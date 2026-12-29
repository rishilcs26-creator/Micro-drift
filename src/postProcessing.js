import {
 BlendFunction,
 EffectComposer,
 EffectPass,
 NormalPass,
 RenderPass,
 SSAOEffect,
 SelectiveBloomEffect,
 Selection,
 SMAAEffect,
 SMAAPreset,
 ToneMappingEffect,
 ToneMappingMode
} from 'postprocessing';

/**
 * PC-only HDR pipeline. The normal pass is explicit: RenderPass does not
 * guarantee a normalBufferTexture, so SSAO must consume NormalPass.texture.
 */
export function createMacroDriftComposer(THREE,renderer,scene,camera,opts={}){
 if(!THREE?.HalfFloatType||!renderer?.render||!scene||!camera)throw new TypeError('Three.js, renderer, scene and camera are required');
 const highQuality=opts.highQuality??true;
 const previousToneMapping=renderer.toneMapping;
 const previousOutputColorSpace=renderer.outputColorSpace;
 renderer.toneMapping=THREE.NoToneMapping;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 const composer=new EffectComposer(renderer,{
  frameBufferType:THREE.HalfFloatType,
  multisampling:opts.multisampling??(highQuality?4:0)
 });
 const renderPass=new RenderPass(scene,camera);
 const normalPass=new NormalPass(scene,camera);
 composer.addPass(renderPass);
 composer.addPass(normalPass);
 const ssaoEffect=new SSAOEffect(camera,normalPass.texture,{
  blendFunction:BlendFunction.MULTIPLY,
  samples:opts.ssaoSamples??(highQuality?16:8),
  rings:4,
  distanceScaling:true,
  depthAwareUpsampling:true,
  intensity:opts.ssaoIntensity??1.8,
  radius:opts.ssaoRadius??.14,
  bias:.025,
  minRadiusScale:.35,
  fade:.05,
  resolutionScale:opts.ssaoResolutionScale??(highQuality ? 0.75 : 0.5)
 });
 const bloomEffect=new SelectiveBloomEffect(scene,camera,{
  blendFunction:BlendFunction.ADD,
  mipmapBlur:true,
  luminanceThreshold:opts.bloomThreshold??1,
  luminanceSmoothing:.25,
  intensity:opts.bloomIntensity??.9,
  radius:.65
 });
 const selection=bloomEffect.selection;
 bloomEffect.inverted=false;
 bloomEffect.ignoreBackground=true;
 const smaaEffect=new SMAAEffect({preset:SMAAPreset.MEDIUM});
 const toneMappingEffect=new ToneMappingEffect({mode:ToneMappingMode.ACES_FILMIC});
 const heatHazeEffect=opts.heatHazeEffect||null;
 composer.addPass(new EffectPass(camera,ssaoEffect,bloomEffect,...(heatHazeEffect?[heatHazeEffect]:[])));
 composer.addPass(new EffectPass(camera,smaaEffect,toneMappingEffect));
 let disposed=false;
 function setBloomMeshes(meshes=[]){
  selection.clear();
  for(const mesh of meshes)if(mesh?.isMesh)selection.add(mesh);
  return selection.size;
 }
 function addBloomObject(root){
  if(!root?.traverse)return 0;
  let count=0;
  root.traverse(object=>{if(object?.isMesh){selection.add(object);count++;}});
  return count;
 }
 function resize(width,height){if(disposed)return false;composer.setSize(Math.max(1,width|0),Math.max(1,height|0));return true;}
 function render(deltaTime){if(disposed)return false;composer.render(deltaTime);return true;}
 function dispose(){
  if(disposed)return false;
  disposed=true;
  composer.dispose();
  selection.clear();
  renderer.toneMapping=previousToneMapping;
  renderer.outputColorSpace=previousOutputColorSpace;
  return true;
 }
 return {composer,renderPass,normalPass,ssaoEffect,selection,bloomEffect,heatHazeEffect,smaaEffect,toneMappingEffect,setBloomMeshes,addBloomObject,resize,render,dispose};
}
