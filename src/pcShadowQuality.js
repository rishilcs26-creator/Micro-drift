const PROFILES=Object.freeze({
 standard:Object.freeze({id:'standard',mapSize:2048,halfExtent:260,near:1,far:1050,bias:-0.00045,normalBias:0.018}),
 high:Object.freeze({id:'high',mapSize:3072,halfExtent:220,near:1,far:900,bias:-0.00035,normalBias:0.014}),
 ultra:Object.freeze({id:'ultra',mapSize:4096,halfExtent:185,near:1,far:760,bias:-0.00025,normalBias:0.01})
});
export function selectPCShadowProfile({hardwareConcurrency=8,deviceMemory=null}={}){
 const cores=Number.isFinite(hardwareConcurrency)?hardwareConcurrency:8;
 const memory=Number.isFinite(deviceMemory)?deviceMemory:null;
 if(cores>=16&&memory!==null&&memory>=16)return PROFILES.ultra;
 if(cores>=8&&(memory===null||memory>=8))return PROFILES.high;
 return PROFILES.standard;
}
export function configurePCShadowQuality(light,hardware={}){
 if(!light?.shadow?.camera||!light.shadow.mapSize?.set)throw new TypeError('A directional light with shadow support is required');
 const profile=selectPCShadowProfile(hardware);
 const shadow=light.shadow,camera=shadow.camera;
 shadow.mapSize.set(profile.mapSize,profile.mapSize);
 camera.left=-profile.halfExtent;camera.right=profile.halfExtent;
 camera.top=profile.halfExtent;camera.bottom=-profile.halfExtent;
 camera.near=profile.near;camera.far=profile.far;
 camera.updateProjectionMatrix();
 shadow.bias=profile.bias;shadow.normalBias=profile.normalBias;
 shadow.radius=profile.id==='standard'?2:profile.id==='high'?3:4;
 shadow.needsUpdate=true;
 return profile;
}
export function listPCShadowProfiles(){return Object.values(PROFILES);}
