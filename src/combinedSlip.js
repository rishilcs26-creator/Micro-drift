import {calculateTireLoadSensitivity} from './tireLoadSensitivity.js?v=build-321-load-sensitivity-1';
const finite=(v,f)=>Number.isFinite(v)?v:f;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Per-wheel friction-circle budget: longitudinal drive/brake force consumes
// part of each tyre's available grip, leaving the remainder for cornering.
export function calculateCombinedSlipCapacity({
 loads=[.25,.25,.25,.25],longitudinalForces=[0,0,0,0],
 frictionCoefficient=1,wheelFrictionCoefficients=[],mass=1.15,gravity=9.81,loadSensitivityExponent=1,referenceWheelLoad=0
}={}){
 const mu=clamp(finite(frictionCoefficient,1),0,4);
 const vehicleMass=Math.max(.01,finite(mass,1.15));
 const g=clamp(finite(gravity,9.81),.1,30);
 const clean=Array.from({length:4},(_,i)=>Math.max(0,finite(loads?.[i],.25)));
 const total=clean.reduce((a,b)=>a+b,0)||1;
 const nominalLoad=referenceWheelLoad>0?clamp(finite(referenceWheelLoad,vehicleMass*g/4),.01,1e7):vehicleMass*g/4;
 const loadSensitivity=clean.map(v=>calculateTireLoadSensitivity(vehicleMass*g*v/total,nominalLoad,loadSensitivityExponent));
 const wheelEffectiveFrictionCoefficients=clean.map((v,index)=>clamp(finite(wheelFrictionCoefficients?.[index],mu)*loadSensitivity[index].factor,0,4));
 const wheelCapacities=clean.map((v,index)=>wheelEffectiveFrictionCoefficients[index]*vehicleMass*g*v/total);
 const wheelLongitudinalForces=Array.from({length:4},(_,i)=>finite(longitudinalForces?.[i],0));
 const wheelLateralCapacities=wheelCapacities.map((capacity,i)=>{
  const longitudinal=Math.min(capacity,Math.abs(wheelLongitudinalForces[i]));
  return Math.sqrt(Math.max(0,capacity*capacity-longitudinal*longitudinal));
 });
 const lateralCapacity=wheelLateralCapacities.reduce((a,b)=>a+b,0);
 const baseCapacity=wheelCapacities.reduce((a,b)=>a+b,0);
 return Object.freeze({
  lateralCapacity,baseCapacity,
  longitudinalUtilization:baseCapacity>1e-9
   ?clamp(wheelCapacities.reduce((sum,capacity,i)=>sum+Math.min(capacity,Math.abs(wheelLongitudinalForces[i])),0)/baseCapacity,0,1):0,
  wheelLateralCapacities:Object.freeze(wheelLateralCapacities),
  wheelLoadSensitivityFactors:Object.freeze(loadSensitivity.map(item=>item.factor)),
  wheelEffectiveFrictionCoefficients:Object.freeze(wheelEffectiveFrictionCoefficients)
 });
}
