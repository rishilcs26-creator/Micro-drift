import {calculateTireLoadSensitivity} from './tireLoadSensitivity.js?v=build-321-load-sensitivity-1';
// Per-wheel hydraulic brake allocation with static axle bias, dynamic axle load,
 // independent thermal fade and a tyre-contact friction ceiling.
 // Wheel order: rear-left, front-left, rear-right, front-right.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const safe=(value,fallback)=>Number.isFinite(value)?value:fallback;
export function distributeBrakeForces({
 brake=0,brakeForce=28,frontBias=.62,loads=[.25,.25,.25,.25],
 temperatures=[22,22,22,22],surfaceMu=[1,1,1,1],lateralForces=[0,0,0,0],
 tireCondition=[1,1,1,1],tireTemperatureGrip=[1,1,1,1],tirePressureGrip=[1,1,1,1],
 pressureScales=[1,1,1,1],mass=1.15,airborne=false,thermalBiasStrength=.18,loadSensitivityExponent=1
}={}) {
 const pedal=clamp(safe(brake,0),0,1),maximum=clamp(safe(brakeForce,0),0,1e5);
 const bias=clamp(safe(frontBias,.62),.4,.8);
 const cleanLoads=Array.from({length:4},(_,i)=>Math.max(.001,safe(loads?.[i],.25)));
 const totalLoad=cleanLoads.reduce((sum,value)=>sum+value,0);
 const normalized=cleanLoads.map(value=>value/totalLoad);
 const vehicleMass=Math.max(.1,safe(mass,1.15)),nominalWheelLoad=vehicleMass*9.81/4;
 const wheelLoadSensitivityFactors=normalized.map(share=>calculateTireLoadSensitivity(share*vehicleMass*9.81,nominalWheelLoad,loadSensitivityExponent).factor);
 const requested=maximum*pedal,wheelForces=[0,0,0,0],wheelDemand=[0,0,0,0],wheelForceDemand=[0,0,0,0];
 const wheelCapacities=[0,0,0,0],wheelLateralDemand=[0,0,0,0];
 const frontLoad=normalized[1]+normalized[3],rearLoad=normalized[0]+normalized[2];
 const fadeAt=index=>clamp(1-Math.max(0,safe(temperatures?.[index],22)-360)/540*.42,.58,1);
 const frontAxleFade=(fadeAt(1)+fadeAt(3))*.5,rearAxleFade=(fadeAt(0)+fadeAt(2))*.5;
 const compensation=clamp(safe(thermalBiasStrength,.18),0,.35);
 const thermalBiasAdjustment=clamp((frontAxleFade-rearAxleFade)*compensation,-.12,.12);
 const effectiveFrontBias=clamp(bias+thermalBiasAdjustment,.4,.8);
 const weightedFront=effectiveFrontBias*frontLoad,weightedRear=(1-effectiveFrontBias)*rearLoad;
 const weightedTotal=Math.max(weightedFront+weightedRear,1e-9);
 const dynamicFrontShare=weightedFront/weightedTotal;
 const axleShares=[{indices:[1,3],share:dynamicFrontShare},{indices:[0,2],share:1-dynamicFrontShare}];
 for(const axle of axleShares){
  const axleLoad=axle.indices.reduce((sum,index)=>sum+normalized[index],0);
  for(const index of axle.indices){
   const loadShare=normalized[index]/Math.max(axleLoad,1e-9);
   const fade=clamp(1-Math.max(0,safe(temperatures?.[index],22)-360)/540*.42,.58,1);
   const mu=Math.max(0,safe(surfaceMu?.[index],1));
   const condition=clamp(safe(tireCondition?.[index],1),0,1);
   const thermalGrip=clamp(safe(tireTemperatureGrip?.[index],1),.2,1.1);
   const pressureGrip=clamp(safe(tirePressureGrip?.[index],1),.82,1);
   const contactCapacity=airborne?0:mu*wheelLoadSensitivityFactors[index]*normalized[index]*vehicleMass*9.81*2.5*(.72+.28*condition)*thermalGrip*pressureGrip;
   const lateralDemand=Math.min(Math.abs(safe(lateralForces?.[index],0)),contactCapacity);
   const remainingLongitudinal=Math.sqrt(Math.max(0,contactCapacity*contactCapacity-lateralDemand*lateralDemand));
   wheelCapacities[index]=remainingLongitudinal;wheelLateralDemand[index]=lateralDemand;
   wheelDemand[index]=requested*axle.share*loadShare*fade;
   wheelForceDemand[index]=wheelDemand[index]*clamp(safe(pressureScales?.[index],1),0,1);
   wheelForces[index]=Math.min(wheelForceDemand[index],remainingLongitudinal);
  }
 }
 return Object.freeze({
  frontBias:bias,effectiveFrontBias,thermalBiasAdjustment,frontAxleFade,rearAxleFade,totalForce:wheelForces.reduce((sum,value)=>sum+value,0),
  wheelForces:Object.freeze(wheelForces),wheelDemand:Object.freeze(wheelDemand),wheelForceDemand:Object.freeze(wheelForceDemand),
  wheelCapacities:Object.freeze(wheelCapacities),wheelLateralDemand:Object.freeze(wheelLateralDemand),
  wheelFade:Object.freeze(temperatures.map(temp=>clamp(1-Math.max(0,safe(temp,22)-360)/540*.42,.58,1))),
  wheelLoadSensitivityFactors:Object.freeze(wheelLoadSensitivityFactors)
 });
}
