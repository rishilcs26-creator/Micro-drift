// Four-corner state owner for the isolated full-scale brake thermal model.
// Wheel order is FL, FR, RL, RR. This module does not apply fade to torque;
// consumers must multiply commanded brake torque by returned effectiveness once.
import { stepBrakeThermalState } from './fullScaleBrakeThermals.js';

export const BRAKE_CORNERS=Object.freeze(['FL','FR','RL','RR']);
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
const validArray=(value)=>Array.isArray(value)&&value.length===4;

export function createBrakeThermalSystem(options={}){
 const ambient=finite(options.ambientTemperatureC,20);
 let temperatures=[ambient,ambient,ambient,ambient];
 let disposed=false;

 function assertActive(){
  if(disposed)throw new Error('Brake thermal system has been disposed.');
 }

 function reset({temperatureC=ambient}={}){
  assertActive();
  const value=finite(temperatureC,ambient);
  temperatures=[value,value,value,value];
  return getState();
 }

 function step({
  brakeTorquesNm=[0,0,0,0],
  wheelOmegaRadS=[0,0,0,0],
  vehicleSpeedMps=0,
  dtSeconds=1/120,
  ambientTemperatureC=ambient
 }={}){
  assertActive();
  if(!validArray(brakeTorquesNm)||!validArray(wheelOmegaRadS)){
   throw new TypeError('brakeTorquesNm and wheelOmegaRadS must each contain FL, FR, RL, RR values.');
  }
  const next=temperatures.map((temperature,index)=>stepBrakeThermalState({
   ...options,
   temperatureC:temperature,
   brakeTorqueNm:Math.max(0,finite(brakeTorquesNm[index],0)),
   wheelOmegaRadS:finite(wheelOmegaRadS[index],0),
   vehicleSpeedMps,
   dtSeconds,
   ambientTemperatureC
  }));
  temperatures=next.map(result=>result.temperatureC);
  return Object.freeze({
   corners:BRAKE_CORNERS,
   temperaturesC:Object.freeze([...temperatures]),
   effectiveness:Object.freeze(next.map(result=>result.brakeEffectiveness)),
   heatInputW:Object.freeze(next.map(result=>result.heatInputW)),
   coolingPowerW:Object.freeze(next.map(result=>result.coolingPowerW))
  });
 }

 function getState(){
  assertActive();
  return Object.freeze({
   corners:BRAKE_CORNERS,
   temperaturesC:Object.freeze([...temperatures])
  });
 }

 function dispose(){
  if(disposed)return;
  disposed=true;
  temperatures=[];
 }

 return Object.freeze({step,getState,reset,dispose});
}
