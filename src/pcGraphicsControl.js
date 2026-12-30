const MODES=Object.freeze(['auto','standard','high','ultra']);
const PROFILES=Object.freeze({
 standard:Object.freeze({id:'standard',label:'Standard',maxPixelRatio:1.5,shadowMapSize:2048,halfExtent:260,near:1,far:1050,bias:-.00045,normalBias:.018,maxAnisotropy:4,viewRadiusChunks:2,lodDistances:[0,160,340],maxSmokeParticles:1000,maxSkidSegments:2048,adaptiveScaleMin:.65}),
 high:Object.freeze({id:'high',label:'High',maxPixelRatio:1.75,shadowMapSize:3072,halfExtent:220,near:1,far:900,bias:-.00035,normalBias:.014,maxAnisotropy:8,viewRadiusChunks:3,lodDistances:[0,220,480],maxSmokeParticles:1800,maxSkidSegments:4096,adaptiveScaleMin:.75}),
 ultra:Object.freeze({id:'ultra',label:'Ultra',maxPixelRatio:2,shadowMapSize:4096,halfExtent:185,near:1,far:760,bias:-.00025,normalBias:.01,maxAnisotropy:16,viewRadiusChunks:4,lodDistances:[0,260,560],maxSmokeParticles:2400,maxSkidSegments:6144,adaptiveScaleMin:.85})
});
export function normalizePCGraphicsMode(value){return MODES.includes(value)?value:'auto';}
export function getPCGraphicsProfile(mode='auto',hardware={}){
 const cores=Number.isFinite(hardware.hardwareConcurrency)?hardware.hardwareConcurrency:8;
 const memory=Number.isFinite(hardware.deviceMemory)?hardware.deviceMemory:null;
 const selected=normalizePCGraphicsMode(mode)==='auto'?(cores>=16&&memory!==null&&memory>=16?'ultra':cores>=8&&(memory===null||memory>=8)?'high':'standard'):normalizePCGraphicsMode(mode);
 return PROFILES[selected];
}
export function applyPCGraphicsProfile(renderer,light,profile,devicePixelRatio=1){
 if(!renderer?.setPixelRatio)throw new TypeError('A WebGL renderer is required');
 const dpr=Number.isFinite(devicePixelRatio)?Math.min(3,Math.max(.5,devicePixelRatio)):1;
 renderer.setPixelRatio(Math.min(dpr,profile.maxPixelRatio));
 if(light?.shadow?.camera&&light.shadow.mapSize?.set){
  const shadow=light.shadow,camera=shadow.camera;
  shadow.mapSize.set(profile.shadowMapSize,profile.shadowMapSize);
  camera.left=-profile.halfExtent;camera.right=profile.halfExtent;
  camera.top=profile.halfExtent;camera.bottom=-profile.halfExtent;
  camera.near=profile.near;camera.far=profile.far;
  camera.updateProjectionMatrix?.();shadow.bias=profile.bias;shadow.normalBias=profile.normalBias;
  shadow.needsUpdate=true;shadow.map?.dispose?.();shadow.map=null;
 }
 return profile;
}
