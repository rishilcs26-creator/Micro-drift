const PROFILES=Object.freeze({
 standard:Object.freeze({id:'standard',resolution:96,interval:1.1,far:190,intensity:.72,movementThreshold:.55,rotationThreshold:.12,idleRefreshInterval:3.6}),
 high:Object.freeze({id:'high',resolution:128,interval:.82,far:280,intensity:.88,movementThreshold:.4,rotationThreshold:.085,idleRefreshInterval:2.8}),
 ultra:Object.freeze({id:'ultra',resolution:192,interval:.62,far:380,intensity:1,movementThreshold:.28,rotationThreshold:.06,idleRefreshInterval:2.1})
});
export function getPCVehicleReflectionProfile(tier='standard'){
 return PROFILES[tier]||PROFILES.standard;
}
export function createPCVehicleReflectionState(){
 return {scene:null,renderer:null,camera:null,target:null,car:null,profile:null,elapsed:0,idleElapsed:0,updates:0,active:false,lastCapturePosition:null,lastCaptureQuaternion:null,materialBindings:new Map()};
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
   if(!state.materialBindings.has(material))state.materialBindings.set(material,{envMap:material.envMap??null,envMapIntensity:Number.isFinite(material.envMapIntensity)?material.envMapIntensity:1});
   const original=state.materialBindings.get(material);
   material.envMap=state.target.texture;
   material.envMapIntensity=original.envMapIntensity*state.profile.intensity;
   material.needsUpdate=true;count++;
  }
 });
 return count;
}
export function disposePCVehicleReflections(state){
 if(!state)return false;
 const camera=state.camera,target=state.target,bindings=state.materialBindings;
 let cleanupError=null;
 const recordError=error=>{if(cleanupError===null)cleanupError=error;};
 try{if(camera?.parent)camera.parent.remove(camera);}catch(error){recordError(error);}
 for(const [material,original] of bindings||[]){
  try{
   material.envMap=original.envMap;
   material.envMapIntensity=original.envMapIntensity;
   material.needsUpdate=true;
  }catch(error){recordError(error);}
 }
 try{bindings?.clear?.();}catch(error){recordError(error);}
 try{target?.dispose?.();}catch(error){recordError(error);}
 state.scene=null;state.renderer=null;state.camera=null;state.target=null;state.car=null;state.profile=null;
 state.elapsed=0;state.idleElapsed=0;state.active=false;state.lastCapturePosition=null;state.lastCaptureQuaternion=null;
 if(cleanupError!==null)throw cleanupError;
 return true;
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
 state.elapsed=profile.interval;state.idleElapsed=0;state.updates=0;state.active=true;state.lastCapturePosition=null;state.lastCaptureQuaternion=null;
 bindPCVehicleReflectionMaterials(state,car);
 return state;
}
function movedSinceCapture(state,car){
 const last=state.lastCapturePosition;
 if(!last)return true;
 const dx=car.position.x-last.x,dy=car.position.y-last.y,dz=car.position.z-last.z;
 if(dx*dx+dy*dy+dz*dz>=state.profile.movementThreshold*state.profile.movementThreshold)return true;
 const q=car.quaternion,lastQ=state.lastCaptureQuaternion;
 if(q&&lastQ){
  const dot=Math.abs(q.x*lastQ.x+q.y*lastQ.y+q.z*lastQ.z+q.w*lastQ.w);
  const angle=2*Math.acos(Math.max(-1,Math.min(1,dot)));
  if(angle>=state.profile.rotationThreshold)return true;
 }
 return false;
}
export function stepPCVehicleReflections(state,{dt,renderer,car}={}){
 if(!state?.active||!state.camera||!state.target||!renderer||!car)return false;
 const delta=Math.max(0,Math.min(.1,Number(dt)||0));
 state.elapsed+=delta;state.idleElapsed+=delta;
 if(state.elapsed+1e-8<state.profile.interval)return false;
 const shouldRefresh=movedSinceCapture(state,car)||state.idleElapsed>=state.profile.idleRefreshInterval;
 state.elapsed=0;
 if(!shouldRefresh)return false;
 state.camera.position.copy(car.position);state.camera.position.y+=.85;
 const wasVisible=car.visible,shadowMap=renderer.shadowMap,wasShadowAutoUpdate=shadowMap?.autoUpdate;
 let captureError=null,restoreError=null;
 try{
  car.visible=false;
  if(shadowMap)shadowMap.autoUpdate=false;
  state.camera.update(renderer,state.scene);
  state.updates++;
  state.lastCapturePosition={x:car.position.x,y:car.position.y,z:car.position.z};
  const q=car.quaternion;state.lastCaptureQuaternion=q?{x:q.x,y:q.y,z:q.z,w:q.w}:null;
  state.idleElapsed=0;
 }catch(error){captureError=error;}
 try{car.visible=wasVisible;}catch(error){restoreError=error;}
 try{if(shadowMap)shadowMap.autoUpdate=wasShadowAutoUpdate;}catch(error){if(restoreError===null)restoreError=error;}
 if(captureError!==null)throw captureError;
 if(restoreError!==null)throw restoreError;
 return true;
}
