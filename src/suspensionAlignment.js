const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const finite=(v,d=0)=>Number.isFinite(v)?v:d;
/**
 * Per-wheel alignment response. Camber is in degrees; toe is degrees per wheel.
 * Negative camber supports cornering, but excessive static/dynamic camber
 * reduces the straight-line footprint. Toe adds a small speed-sensitive scrub cost.
 */
export function sampleSuspensionAlignment({camber=-1,toe=0,dynamicCamber=0,corneringLoad=0,slipAngle=0,speed=0}={}){
 const staticCamber=clamp(finite(camber),-5,3);
 const dynamic=clamp(finite(dynamicCamber),-3,3);
 const effectiveCamber=clamp(staticCamber+dynamic,-7,5);
 const effectiveToe=clamp(finite(toe),-1.5,1.5);
 const cornering=clamp(Math.abs(finite(corneringLoad))+Math.abs(finite(slipAngle))*.35,0,1.8);
 const optimumCamber=clamp(-.45-cornering*.95,-2.2,-.45);
 const camberError=Math.abs(effectiveCamber-optimumCamber);
 const camberFactor=clamp(1-camberError*.026, .82,1.035);
 const toeScrub=Math.abs(effectiveToe)*clamp(Math.abs(finite(speed))/24,0,1.5);
 const toeFactor=clamp(1-toeScrub*.012,.94,1);
 const gripFactor=clamp(camberFactor*toeFactor,.78,1.035);
 return Object.freeze({staticCamber,dynamicCamber:dynamic,effectiveCamber,effectiveToe,camberFactor,toeFactor,gripFactor});
}
