// Per-corner tyre stress inferred from the forces actually routed to each wheel.
// This is a bounded load/capacity utilisation proxy, not a measured kinematic slip ratio.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const finite=(v,f)=>Number.isFinite(v)?v:f;
export function samplePerWheelTireStress({
 driveForces=[],brakeForces=[],loads=[],surfaceMu=[],mass=1200,gravity=9.81,
 wheelSlipRatio=0,wheelKinematicSlipRatios=[],wheelSlipAngles=[],slipAngle=0,brake=0
}={}){
 const safeMass=clamp(finite(mass,1200),100,10000);
 const safeGravity=clamp(finite(gravity,9.81),1,30);
 const aggregateSlip=clamp(finite(wheelSlipRatio,0),0,3);
 const aggregateAngle=clamp(finite(slipAngle,0),-1.8,1.8);
 const pedalBrake=clamp(finite(brake,0),0,1);
 const drive=Array.isArray(driveForces)?driveForces:[];
 const brakeForceValues=Array.isArray(brakeForces)?brakeForces:[];
 const normalLoads=Array.isArray(loads)?loads:[];
 const grip=Array.isArray(surfaceMu)?surfaceMu:[];
 const maxDriveForce=Math.max(0,...Array.from({length:4},(_,index)=>Math.abs(finite(drive[index],0))));
 return Array.from({length:4},(_,index)=>{
  const load=clamp(finite(normalLoads[index],.25),.025,.8);
  const mu=clamp(finite(grip[index],1),.08,2.5);
  const capacity=Math.max(1,safeMass*safeGravity*load*mu);
  const wheelDrive=Math.abs(finite(drive[index],0));
  const braking=Math.abs(finite(brakeForceValues[index],0));
  const utilisation=clamp((wheelDrive+braking)/capacity,0,3);
  // Only the excess over a normal working-force band adds local spin/stress.
  const forceSlip=clamp(Math.max(0,utilisation-.68)*.9,0,2.5);
  const driveShare=wheelDrive>1e-6?clamp(wheelDrive/Math.max(maxDriveForce,1),.25,1):0;
  const kinematicSlip=Math.abs(clamp(finite(wheelKinematicSlipRatios[index],0),-3,3));
  const localSlipRatio=Math.max(aggregateSlip*driveShare,forceSlip,kinematicSlip);
  // Lighter-loaded corners have less lateral force reserve for the same chassis slip.
  const lateralSensitivity=clamp(Math.sqrt(.25/load),.8,1.25);
  const measuredSlipAngle=finite(wheelSlipAngles[index],NaN);\n  const localSlipAngle=clamp(Number.isFinite(measuredSlipAngle)?measuredSlipAngle:aggregateAngle*lateralSensitivity,-1.8,1.8);
  const localBrake=clamp(Math.max(pedalBrake*.12,braking/capacity),0,1);
  return Object.freeze({
   load,frictionCapacity:capacity,longitudinalUtilisation:utilisation,
   wheelSlipRatio:localSlipRatio,slipAngle:localSlipAngle,brake:localBrake
  });
 });
}
