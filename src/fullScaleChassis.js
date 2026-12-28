// Full-scale static and dynamic four-wheel normal-load estimator.
// SI units. Wheel order: front-left, front-right, rear-left, rear-right.
// Positive longitudinal acceleration is forward (load transfers rearward).
// Positive lateral acceleration transfers load from left tyres to right tyres.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
const positive=(v,fallback)=>Number.isFinite(v)&&v>0?v:fallback;

export function calculateFullScaleWheelLoads({
 massKg=1400,wheelbaseM=2.6,trackWidthM=1.6,cgHeightM=.5,
 frontWeightFraction=.55,longitudinalAccelerationMps2=0,
 lateralAccelerationMps2=0,gravityMps2=9.81
}={}){
 const mass=positive(massKg,1400),wheelbase=positive(wheelbaseM,2.6);
 const track=positive(trackWidthM,1.6),cg=Math.max(0,finite(cgHeightM,.5));
 const gravity=positive(gravityMps2,9.81);
 const frontStatic=clamp(finite(frontWeightFraction,.55),.05,.95);
 const ax=finite(longitudinalAccelerationMps2,0),ay=finite(lateralAccelerationMps2,0);
 const total=mass*gravity;
 const transferLongitudinal=mass*ax*cg/wheelbase;
 const frontAxle=clamp(total*frontStatic-transferLongitudinal,total*.02,total*.98);
 const rearAxle=total-frontAxle;
 // Lateral transfer is distributed between axles in proportion to their
 // instantaneous axle load, keeping the front/rear load split coherent.
 const transferLateral=mass*ay*cg/track;
 const frontTransfer=transferLateral*(frontAxle/total);
 const rearTransfer=transferLateral*(rearAxle/total);
 const raw=[
  frontAxle*.5-frontTransfer,frontAxle*.5+frontTransfer,
  rearAxle*.5-rearTransfer,rearAxle*.5+rearTransfer
 ];
 const minimum=total*.0025;
 const bounded=raw.map(load=>Math.max(minimum,load));
 const sum=bounded.reduce((a,b)=>a+b,0);
 const loads=bounded.map(load=>load*total/sum);
 const frontTotal=loads[0]+loads[1],rearTotal=loads[2]+loads[3];
 return Object.freeze({
  loadsN:Object.freeze(loads),
  normalized:Object.freeze(loads.map(load=>load/total)),
  totalLoadN:loads.reduce((a,b)=>a+b,0),
  frontAxleLoadN:frontTotal,rearAxleLoadN:rearTotal,
  frontWeightFraction:frontTotal/total,
  leftLoadN:loads[0]+loads[2],rightLoadN:loads[1]+loads[3]
 });
}
