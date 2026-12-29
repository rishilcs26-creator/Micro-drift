const PROFILES=Object.freeze({
 standard:Object.freeze({id:'standard',resolution:96,interval:1.1,far:190,intensity:.72}),
 high:Object.freeze({id:'high',resolution:128,interval:.82,far:280,intensity:.88}),
 ultra:Object.freeze({id:'ultra',resolution:192,interval:.62,far:380,intensity:1})
});
export function getPCVehicleReflectionProfile(tier='standard'){
 return PROFILES[tier]||PROFILES.standard;
}
export function createPCVehicleReflectionState(){
 return {scene:null,renderer:null,camera:null,target:null,car:null,profile:null,elapsed:0,updates:0,active:false};
}
export function bindPCVehicleReflectionMaterials(state,car){
 if(!state?.target?.texture||!car?.traverse)return 0;
 let count=0;
 car.traverse(object=>{
  const materials=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);
  for(const material of materials){
   if(!material?.isMeshPhysicalMaterial)continue;
   const reflective=(Number(material.metalness)||0)>.12||(Number(material.clearcoat)||0)>.25||(Number(material.transmission)||0)>.01;
   if(!reflective)continue;
   if(material.userData.pcBaseEnvMapIntensity===undefined)material.userData.pcBaseEnvMapIntensity=Number.isFinite(material.envMapIntensity)?material.envMapIntensity:1;
   material.envMap=state.target.texture;
   material.envMapIntensity=material.userData.pcBaseEnvMapIntensity*state.profile.intensity;
   material.needsUpdate=true;count++;
  }
 });
 return count;
}
export function disposePCVehicleReflections(state){
 if(!state)return;
 if(state.camera?.parent)state.camera.parent.remove(state.camera);
 state.target?.dispose?.();
 state.scene=null;state.renderer=null;state.camera=null;state.target=null;state.car=null;state.profile=null;
 state.elapsed=0;state.active=false;
}
export function configurePCVehicleReflections(state,{THREE,renderer,scene,car,profile}){
 if(!state||!THREE?.WebGLCubeRenderTarget||!THREE?.CubeCamera||!renderer||!scene||!car)throw new TypeError('PC reflection probe dependencies are required');
 disposePCVehicleReflections(state);
 const target=new THREE.WebGLCubeRenderTarget(profile.resolution,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 target.texture.colorSpace=THREE.SRGBColorSpace;
 const camera=new THREE.CubeCamera(.2,profile.far,target);
 camera.name='pc-dynamic-vehicle-reflection-probe';
 camera.position.copy(car.position);camera.position.y+=.85;
 scene.add(camera);
 state.scene=scene;state.renderer=renderer;state.camera=camera;state.target=target;state.car=car;state.profile=profile;
 state.elapsed=profile.interval;state.updates=0;state.active=true;
 bindPCVehicleReflectionMaterials(state,car);
 return state;
}
export function stepPCVehicleReflections(state,{dt,renderer,car}={}){
 if(!state?.active||!state.camera||!state.target||!renderer||!car)return false;
 state.elapsed+=Math.max(0,Math.min(.1,Number(dt)||0));
 if(state.elapsed+1e-8<state.profile.interval)return false;
 state.elapsed%=state.profile.interval;
 state.camera.position.copy(car.position);state.camera.position.y+=.85;
 const wasVisible=car.visible,shadowMap=renderer.shadowMap,wasShadowAutoUpdate=shadowMap?.autoUpdate;
 try{
  car.visible=false;
  if(shadowMap)shadowMap.autoUpdate=false;
  state.camera.update(renderer,state.scene);
  state.updates++;
 }finally{
  car.visible=wasVisible;
  if(shadowMap)shadowMap.autoUpdate=wasShadowAutoUpdate;
 }
 return true;
}
