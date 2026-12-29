import {BlendFunction,EffectComposer,EffectPass,NormalPass,RenderPass,SelectiveBloomEffect,SSAOEffect,SMAAEffect,SMAAPreset} from 'postprocessing';

import {getMobileBloomProfile} from './mobileBloomQuality.js?v=mobile-bloom-quality-1';

export function createMobileBloomComposer(THREE,renderer,scene,camera,{qualityTier=0}={}){
 if(!THREE?.UnsignedByteType||!renderer?.render||!scene||!camera)throw new TypeError('Mobile bloom requires Three.js, renderer, scene and camera');
 const profile=getMobileBloomProfile(qualityTier);
 const composer=new EffectComposer(renderer,{frameBufferType:THREE.UnsignedByteType,multisampling:0});
 const renderPass=new RenderPass(scene,camera);
 const normalPass=new NormalPass(scene,camera);
 const ssaoEffect=new SSAOEffect(camera,normalPass.texture,{blendFunction:BlendFunction.MULTIPLY,samples:6,rings:3,distanceScaling:true,depthAwareUpsampling:true,intensity:profile.ssaoIntensity,radius:profile.ssaoRadius,bias:.025,minRadiusScale:.3,fade:.05,resolutionScale:profile.ssaoResolutionScale});
 ssaoEffect.enabled=profile.ssaoEnabled;normalPass.enabled=profile.ssaoEnabled;
 const smaaEffect=new SMAAEffect({preset:SMAAPreset.LOW});smaaEffect.enabled=profile.smaaEnabled;
 const bloomEffect=new SelectiveBloomEffect(scene,camera,{
  blendFunction:BlendFunction.ADD,mipmapBlur:true,
  luminanceThreshold:profile.threshold,luminanceSmoothing:.22,
  intensity:profile.intensity,radius:profile.radius
 });
 bloomEffect.inverted=false;bloomEffect.ignoreBackground=true;bloomEffect.enabled=profile.enabled;
 const selection=bloomEffect.selection;
 composer.addPass(renderPass);
 composer.addPass(normalPass);
 composer.addPass(new EffectPass(camera,ssaoEffect,bloomEffect));
 composer.addPass(new EffectPass(camera,smaaEffect));
 let disposed=false;
 function setBloomMeshes(meshes=[]){
  selection.clear();
  for(const mesh of meshes)if(mesh?.isMesh)selection.add(mesh);
  return selection.size;
 }
 function setQualityTier(tier){
  if(disposed)return false;
  const next=getMobileBloomProfile(tier);
  bloomEffect.intensity=next.intensity;
  bloomEffect.radius=next.radius;
  bloomEffect.enabled=next.enabled;
  ssaoEffect.intensity=next.ssaoIntensity;
  ssaoEffect.radius=next.ssaoRadius;
  ssaoEffect.enabled=next.ssaoEnabled;
  normalPass.enabled=next.ssaoEnabled;
  smaaEffect.enabled=next.smaaEnabled;
  return true;
 }
 function resize(width,height){if(disposed)return false;composer.setSize(Math.max(1,width|0),Math.max(1,height|0));return true;}
 function render(deltaTime){if(disposed)return false;composer.render(deltaTime);return true;}
 function dispose(){if(disposed)return false;disposed=true;composer.dispose();selection.clear();return true;}
 return {composer,renderPass,normalPass,ssaoEffect,bloomEffect,smaaEffect,selection,setBloomMeshes,setQualityTier,resize,render,dispose};
}
