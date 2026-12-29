const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const finite=(v,d=0)=>Number.isFinite(v)?v:d;
const SURFACE_RESPONSE=Object.freeze({asphalt:1,wetAsphalt:.92,concrete:1.08,grass:.72,dirt:.78,gravel:.68,rock:1.16,sand:.58,mud:.62,snow:.66,ice:.84});
/** Convert a wheel's terrain-compression change into a bounded, damped bump/pothole response. */
export function sampleRoadImpactResponse({compressionDelta=0,dt=1/60,velocity=0,surface='asphalt',normalY=1,speed=0}={}){
 const delta=clamp(finite(compressionDelta),-.09,.09);
 const step=clamp(finite(dt,1/60),1/240,.05);
 const material=SURFACE_RESPONSE[surface]??.85;
 const slope=clamp(finite(normalY,1),.35,1);
 const speedFactor=clamp(Math.abs(finite(speed))/24,.2,1.25);
 const impact=clamp(Math.abs(delta)*material*slope*speedFactor/.018,0,1);
 const rising=delta>0;
 const response=rising?.2:.105;
 const velocityImpulse=clamp(delta/step*response*material,-1.15,1.15);
 const dampingMultiplier=clamp(1+impact*(rising?.62:.38),1,1.9);
 return Object.freeze({impact,velocityImpulse,dampingMultiplier,compression:rising?delta:0,rebound:rising?0:-delta});
}
