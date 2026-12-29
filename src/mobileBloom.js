import {BlendFunction,EffectComposer,EffectPass,RenderPass,SelectiveBloomEffect} from 'postprocessing';

const PROFILES=Object.freeze([
 Object.freeze({enabled:true,intensity:.48,threshold:1.12,radius:.55}),
 Object.freeze({enabled:true,intensity:.3,threshold:1.18,radius:.48}),
 Object.freeze({enabled:false,intensity:0,threshold:1.24,radius:.4})
]);
export function getMobileBloomProfile(qualityTier=0){
 return PROFILES[Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)))];
}
export function createMobileBloomComposer(THREE,renderer,scene,camera,{qualityTier=0}={}){
 if(!THREE?.UnsignedByteType||!renderer?.render||!scene||!camera)throw new TypeError('Mobile bloom requires Three.js, renderer, scene and camera');
 const profile=getMobileBloomProfile(qualityTier);
 const composer=new EffectComposer(renderer,{frameBufferType:THREE.UnsignedByteType,multisampling:0});
 const renderPass=new RenderPass(scene,camera);
 const bloomEffect=new SelectiveBloomEffect(scene,camera,{
  blendFunction:BlendFunction.ADD,mipmapBlur:true,
  luminanceThreshold:profile.threshold,luminanceSmoothing:.22,
  intensity:profile.intensity,radius:profile.radius
 });
 bloomEffect.inverted=false;bloomEffect.ignoreBackground=true;bloomEffect.enabled=profile.enabled;
 const selection=bloomEffect.selection;
 composer.addPass(renderPass);
 composer.addPass(new EffectPass(camera,bloomEffect));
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
  bloomEffect.luminanceMaterial.threshold=next.threshold;
  bloomEffect.radius=next.radius;
  bloomEffect.enabled=next.enabled;
  return true;
 }
 function resize(width,height){if(disposed)return false;composer.setSize(Math.max(1,width|0),Math.max(1,height|0));return true;}
 function render(deltaTime){if(disposed)return false;composer.render(deltaTime);return true;}
 function dispose(){if(disposed)return false;disposed=true;composer.dispose();selection.clear();return true;}
 return {composer,renderPass,bloomEffect,selection,setBloomMeshes,setQualityTier,resize,render,dispose};
}
