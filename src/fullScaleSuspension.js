// Isolated full-scale suspension spring/damper model. SI units.
// Compression and compression velocity are positive when the wheel moves upward
// relative to the chassis. Returned force is the upward support force on the chassis.
const finite=(v,f)=>Number.isFinite(v)?v:f;
const positive=(v,f)=>Number.isFinite(v)&&v>0?v:f;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

export function calculateSuspensionForce({
 compressionM=0,compressionVelocityMps=0,
 springRateNm=30000,damperBumpNsM=3500,damperReboundNsM=4500,
 maxCompressionM=.18,maxDroopM=.12,bumpStopRateNm=180000,
 preloadN=0
}={}){
 const spring=positive(springRateNm,0);
 const bump=positive(damperBumpNsM,0);
 const rebound=positive(damperReboundNsM,0);
 const travel=positive(maxCompressionM,0);
 const droop=positive(maxDroopM,0);
 if(!spring||!travel||!droop)throw new TypeError('Spring rate and suspension travel must be positive.');
 const compression=clamp(finite(compressionM,0),-droop,travel);
 const velocity=finite(compressionVelocityMps,0);
 const dampingRate=velocity>=0?bump:rebound;
 const springForce= Math.max(0,finite(preloadN,0)+spring*compression);
 const dampingForce=dampingRate*velocity;
 const excess=Math.max(0,finite(compressionM,0)-travel);
 const bumpStopForce=positive(bumpStopRateNm,0)*excess*excess;
 const droopLimitForce=compressionM < -droop ? spring*Math.abs(compressionM+droop) : 0;
 const total=Math.max(0,springForce+dampingForce+bumpStopForce+droopLimitForce);
 return Object.freeze({
  compressionM:compression,compressionVelocityMps:velocity,
  springForceN:springForce,dampingForceN:dampingForce,
  bumpStopForceN:bumpStopForce,droopLimitForceN:droopLimitForce,
  totalForceN:total
 });
}

/** Anti-roll bar transfers equal and opposite vertical force across an axle. */
export function calculateAntiRollBarForces({
 leftCompressionM=0,rightCompressionM=0,
 stiffnessNm=0,maxForceN=12000
}={}){
 const k=Math.max(0,finite(stiffnessNm,0));
 const limit=positive(maxForceN,12000);
 const raw=k*(finite(leftCompressionM,0)-finite(rightCompressionM,0));
 const transfer=clamp(raw,-limit,limit);
 return Object.freeze({leftForceN:-transfer,rightForceN:transfer,transferForceN:transfer});
}

/** Four-corner force aggregation. Wheel order: FL, FR, RL, RR. */
export function evaluateFourWheelSuspension({
 compressionsM=[0,0,0,0],compressionVelocitiesMps=[0,0,0,0],
 front={},rear={}
}={}){
 if(!Array.isArray(compressionsM)||compressionsM.length!==4||
    !Array.isArray(compressionVelocitiesMps)||compressionVelocitiesMps.length!==4)
  throw new TypeError('Four compression and velocity values are required in FL, FR, RL, RR order.');
 const corners=compressionsM.map((compression,i)=>calculateSuspensionForce({
  ... (i<2?front:rear),compressionM:compression,
  compressionVelocityMps:compressionVelocitiesMps[i]
 }));
 const frontBar=calculateAntiRollBarForces({
  leftCompressionM:compressionsM[0],rightCompressionM:compressionsM[1],
  ...(front.antiRollBar||{})
 });
 const rearBar=calculateAntiRollBarForces({
  leftCompressionM:compressionsM[2],rightCompressionM:compressionsM[3],
  ...(rear.antiRollBar||{})
 });
 const forces=corners.map((corner,i)=>corner.totalForceN+(i===0?frontBar.leftForceN:i===1?frontBar.rightForceN:i===2?rearBar.leftForceN:rearBar.rightForceN));
 return Object.freeze({
  corners:Object.freeze(corners),antiRollBars:Object.freeze({front:frontBar,rear:rearBar}),
  wheelForcesN:Object.freeze(forces),
  totalSupportForceN:forces.reduce((sum,value)=>sum+value,0)
 });
}
