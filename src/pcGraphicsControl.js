const MODES=Object.freeze(['auto','standard','high','ultra']);
const PROFILES=Object.freeze({
 standard:Object.freeze({id:'standard',label:'Standard',maxPixelRatio:1.5,shadowMapSize:2048,halfExtent:260,near:1,far:1050,bias:-0.00045,normalBias:0.01,maxAnisotropy:168,maxAnisotropy:4}),
 high:Object.freeze({id:'high',label:'High',maxPixelRatio:1.75,shadowMapSize:3072,halfExtent:220,near:1,far:900,bias:-0.00035,normalBias:0.014,maxAnisotropy:8}),
 ultra:Object.freeze({id:'ultra',label:'Ultra',maxPixelRatio:2,shadowMapSize:4096,halfExtent:185,near:1,far:760,bias:-0.00025,normalBias:0.01})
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
  camera.updateProjectionMatrix?.();
  shadow.bias=profile.bias;shadow.normalBias=profile.normalBias;
  shadow.needsUpdate=true;
  shadow.map?.dispose?.();shadow.map=null;
 }
 return profile;
}
