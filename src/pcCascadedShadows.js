function finiteLightIntensity(value,fallback=1){const intensity=Number(value);return Number.isFinite(intensity)?Math.max(0,intensity):fallback;}
function directionFromSun(THREE,sun){
 const direction=new THREE.Vector3().subVectors(sun.target.position,sun.position);
 const finite=[direction.x,direction.y,direction.z].every(Number.isFinite);
 if(!finite||direction.lengthSq()<1e-8)direction.set(0,-1,0);
 return direction.normalize();
}
export function getPCCascadeShadowMapSize(profile){
 const requested=Number(profile?.shadowMapSize);
 const base=Number.isFinite(requested)&&requested>0?requested:2048;
 return Math.round(Math.min(8192,Math.max(1024,base*.5)));
}
export function getPCCascadeShadowTuning(profile){
 const id=profile?.id||'high';
 const size=getPCCascadeShadowMapSize(profile);
 const tuning=id==='ultra'?{bias:-.00012,normalBias:.012,radius:.7}:id==='standard'?{bias:-.00028,normalBias:.026,radius:1.45}:{bias:-.00018,normalBias:.018,radius:1.05};
 return {size,...tuning};
}
export function createPCCascadedShadowState({THREE,CSM,scene,camera,sun,profile}){
 if(!THREE?.Group||!THREE?.Vector3||!CSM||!scene?.add||!camera||!sun)throw new TypeError('Three.js, CSM, scene, camera and sun are required');
 const root=new THREE.Group();root.name='pc-cascaded-sun-shadows';scene.add(root);
 const csm=new CSM({camera,parent:root,cascades:3,maxFar:Math.min(Number(camera.far)||1400,1600),mode:'practical',
  shadowMapSize:getPCCascadeShadowTuning(profile).size,shadowBias:getPCCascadeShadowTuning(profile).bias,lightDirection:directionFromSun(THREE,sun),
  lightIntensity:finiteLightIntensity(sun.intensity,1),lightNear:1,lightFar:1800,lightMargin:180});
 csm.fade=true;
 const originalSunVisible=sun.visible,originalSunCastShadow=sun.castShadow;
 sun.visible=false;sun.castShadow=false;
 const attached=new WeakSet(),originalCallbacks=new Map();
 let disposed=false;
 function setupMaterial(material){
  if(disposed||!material||attached.has(material)||!(material.isMeshStandardMaterial||material.isMeshPhysicalMaterial))return false;
  const previousCompile=material.onBeforeCompile,previousKey=material.customProgramCacheKey;
  csm.setupMaterial(material);
  const cascadeCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   cascadeCompile?.call(this,shader,renderer);
  };
  material.customProgramCacheKey=function(){
   return String(previousKey?.call(this)||'')+'|pc-csm-cascades-3-v1';
  };
  material.needsUpdate=true;
  attached.add(material);originalCallbacks.set(material,{onBeforeCompile:previousCompile,customProgramCacheKey:previousKey});
  return true;
 }
 function setupObject(object){
  if(!object?.traverse)return 0;
  let count=0;
  object.traverse(child=>{
   const materials=Array.isArray(child.material)?child.material:(child.material?[child.material]:[]);
   for(const material of materials)if(setupMaterial(material))count++;
  });
  return count;
 }
 function setProfile(nextProfile){
  if(disposed)return false;
  const tuning=getPCCascadeShadowTuning(nextProfile),size=tuning.size;
  activeRadius=tuning.radius;
  csm.shadowMapSize=size;csm.shadowBias=tuning.bias;
  for(const light of csm.lights||[]){
   light.shadow.mapSize.set(size,size);light.shadow.bias=tuning.bias;light.shadow.normalBias=tuning.normalBias;light.shadow.radius=tuning.radius;
   light.shadow.map?.dispose?.();light.shadow.map=null;light.shadow.needsUpdate=true;
   light.shadow.camera?.updateProjectionMatrix?.();
  }
  csm.updateFrustums();
  return size;
 }
 let activeRadius=getPCCascadeShadowTuning(profile).radius;
 function update({shadowSoftness=1}={}){
  if(disposed)return false;
  const softness=Number.isFinite(shadowSoftness)?Math.min(1.5,Math.max(.65,shadowSoftness)):1;
  const direction=directionFromSun(THREE,sun);
  csm.lightDirection.copy(direction);
  for(const light of csm.lights||[]){
   light.color.copy(sun.color);
   light.intensity=finiteLightIntensity(sun.intensity,0);
   light.shadow.radius=activeRadius*softness;
  }
  camera.updateMatrixWorld?.();
  csm.update();
 }
 function resize(){if(disposed)return false;csm.updateFrustums();return true;}
 function dispose(){
  if(disposed)return false;
  disposed=true;
  let cleanupError=null;
  const recordError=error=>{if(cleanupError===null)cleanupError=error;};
  for(const light of csm.lights||[]){
   try{light.shadow.map?.dispose?.();}catch(error){recordError(error);}
   finally{light.shadow.map=null;}
  }
  try{csm.dispose();}catch(error){recordError(error);}
  try{csm.remove();}catch(error){recordError(error);}
  for(const [material,callbacks] of originalCallbacks){
   try{
    material.onBeforeCompile=callbacks.onBeforeCompile;
    if(callbacks.customProgramCacheKey)material.customProgramCacheKey=callbacks.customProgramCacheKey;
    else delete material.customProgramCacheKey;
    material.needsUpdate=true;
   }catch(error){recordError(error);}
  }
  originalCallbacks.clear();
  try{root.parent?.remove(root);}catch(error){recordError(error);}
  try{sun.visible=originalSunVisible;sun.castShadow=originalSunCastShadow;}catch(error){recordError(error);}
  if(cleanupError!==null)throw cleanupError;
  return true;
 }
 setProfile(profile);update();
 return {csm,root,setupObject,setupMaterial,setProfile,update,resize,dispose};
}
