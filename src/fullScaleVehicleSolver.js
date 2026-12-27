// Full-scale four-wheel force evaluator.
// Renderer-independent. SI units. Wheel order: FL, FR, RL, RR.
// This is a quasi-static tyre-force stage: wheel angular inertia/spin-up and
// suspension oscillation are intentionally left for the next integration pass.
import {engineTorqueAtRpm,calculateClutchTransfer,calculateGearboxOutput,distributeDifferentialTorque,DEFAULT_GEAR_RATIOS} from './fullScalePowertrain.js';
import {calculateFullScaleWheelLoads} from './fullScaleChassis.js';
import {calculateFullScaleTireForces} from './fullScaleTireModel.js';

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
const positive=(v,fallback)=>Number.isFinite(v)&&v>0?v:fallback;
const sign=(v)=>v<0?-1:v>0?1:0;

export function evaluateFullScaleVehicle(spec,state={},controls={},options={}){
 if(!spec||!['FWD','RWD','AWD'].includes(spec.drivetrain))throw new TypeError('A calibrated FWD, RWD or AWD vehicle specification is required.');
 const mass=positive(spec.massKg,0);
 const wheelbase=positive(spec.wheelbaseM,0);
 const track=positive(spec.trackWidthM,0);
 const radius=positive(spec.wheelRadiusM,0);
 if(!mass||!wheelbase||!track||!radius)throw new TypeError('Vehicle mass, wheelbase, track width and wheel radius must be positive.');
 const dt=clamp(finite(options.dtSeconds,1/120),1/1000,.05);
 const throttle=clamp(finite(controls.throttle,0),0,1);
 const brake=clamp(finite(controls.brake,0),0,1);
 const steer=clamp(finite(controls.steer,0),-1,1);
 const handbrake=clamp(finite(controls.handbrake,0),0,1);
 const maxSteer=clamp(finite(options.maxSteerAngleRad,.55),.05,.9);
 const steerAngle=steer*maxSteer;
 const engineRpm=Math.max(0,finite(state.engineRpm,850));
 const gear=Math.trunc(finite(state.gear,1));
 const clutchEngagement=clamp(finite(controls.clutchEngagement,1),0,1);
 const engineTorqueNm=engineTorqueAtRpm(spec,engineRpm,throttle,{
  idleRpm:options.idleRpm??850,redlineRpm:options.redlineRpm??7200
 });
 const engineOmegaRadS=engineRpm*Math.PI/30;
 const clutch=calculateClutchTransfer({
  engineTorqueNm,engineOmegaRadS,
  inputOmegaRadS:finite(state.inputShaftOmegaRadS,engineOmegaRadS),
  engagement:clutchEngagement,capacityNm:options.clutchCapacityNm??650
 });
 const gearbox=calculateGearboxOutput({
  engineTorqueNm:clutch.transmittedTorqueNm,gear,
  gearRatios:options.gearRatios??DEFAULT_GEAR_RATIOS,
  finalDrive:options.finalDrive??3.9,efficiency:options.drivetrainEfficiency??.9
 });
 const slipRatios=Array.isArray(state.wheelSlipRatios)&&state.wheelSlipRatios.length===4
  ?state.wheelSlipRatios.map(v=>Math.max(0,finite(v,0))):[0,0,0,0];
 const wheelTorques=distributeDifferentialTorque(gearbox.wheelTorqueNm,spec.drivetrain,slipRatios,{
  frontRearBias:options.frontRearBias??.5,limitedSlipBias:options.limitedSlipBias??1
 });
 const vx=finite(state.vxMps,0),vy=finite(state.vyMps,0),yawRate=finite(state.yawRateRadS,0);
 const lateralAcceleration=vx*yawRate;
 const loads=calculateFullScaleWheelLoads({
  massKg:mass,wheelbaseM:wheelbase,trackWidthM:track,
  cgHeightM:spec.centreOfGravityHeightM,
  frontWeightFraction:spec.frontWeightFraction,
  longitudinalAccelerationMps2:finite(state.longitudinalAccelerationMps2,0),
  lateralAccelerationMps2:lateralAcceleration
 });
 const wheelPositions=[
  [wheelbase/2,track/2],[wheelbase/2,-track/2],
  [-wheelbase/2,track/2],[-wheelbase/2,-track/2]
 ];
 const muValues=Array.isArray(options.wheelFriction)&&options.wheelFriction.length===4
  ?options.wheelFriction.map(v=>Math.max(0,finite(v,1))):[1,1,1,1];
 const brakeBias=clamp(finite(options.frontBrakeBias,.62),.1,.9);
 const brakeTorque=positive(options.maxBrakeTorquePerWheelNm,1900)*brake;
 const brakeTorques=[brakeTorque*brakeBias*2,brakeTorque*brakeBias*2,brakeTorque*(1-brakeBias)*2,brakeTorque*(1-brakeBias)*2];
 const wheelResults=wheelPositions.map(([x,y],i)=>{
  const wheelSteer=i<2?steerAngle:0;
  const contactVx=vx-yawRate*y;
  const contactVy=vy+yawRate*x;
  const wheelVx=contactVx*Math.cos(wheelSteer)+contactVy*Math.sin(wheelSteer);
  const wheelVy=-contactVx*Math.sin(wheelSteer)+contactVy*Math.cos(wheelSteer);
  const slipAngle=Math.atan2(wheelVy,Math.max(.5,Math.abs(wheelVx)));
  const driveForceN=wheelTorques[i]/radius;
  const brakeSign=sign(wheelVx)||sign(driveForceN);
  const handbrakeTorque=i>=2?handbrake*positive(options.handbrakeTorquePerWheelNm,1200):0;
  const requestedLongitudinalForceN=driveForceN-
   brakeSign*(brakeTorques[i]+handbrakeTorque)/radius;
  const stiffness=positive(options.longitudinalStiffnessN,14000);
  const demandSlipRatio=clamp(requestedLongitudinalForceN/stiffness,-3,3);
  const tyre=calculateFullScaleTireForces({
   normalLoadN:loads.loadsN[i],frictionCoefficient:muValues[i],
   slipRatio:demandSlipRatio,slipAngleRad:slipAngle,
   longitudinalStiffnessN:stiffness,
   corneringStiffnessNPerRad:options.corneringStiffnessNPerRad??65000,
   frictionEllipseExponent:options.frictionEllipseExponent??2
  });
  const bodyFx=tyre.longitudinalForceN*Math.cos(wheelSteer)-tyre.lateralForceN*Math.sin(wheelSteer);
  const bodyFy=tyre.longitudinalForceN*Math.sin(wheelSteer)+tyre.lateralForceN*Math.cos(wheelSteer);
  return Object.freeze({
   normalLoadN:loads.loadsN[i],wheelTorqueNm:wheelTorques[i],
   driveForceN,brakeTorqueNm:brakeTorques[i]+handbrakeTorque,
   slipRatio:demandSlipRatio,slipAngleRad:slipAngle,
   longitudinalForceN:tyre.longitudinalForceN,lateralForceN:tyre.lateralForceN,
   bodyForceX:bodyFx,bodyForceY:bodyFy,
   gripUtilization:tyre.utilization,gripLimitN:tyre.gripLimitN
  });
 });
 let forceX=0,forceY=0,yawMoment=0;
 wheelResults.forEach((wheel,i)=>{
  forceX+=wheel.bodyForceX;forceY+=wheel.bodyForceY;
  yawMoment+=wheelPositions[i][0]*wheel.bodyForceY-wheelPositions[i][1]*wheel.bodyForceX;
 });
 const speed=Math.hypot(vx,vy);
 const airDensity=positive(options.airDensityKgM3,1.225);
 const dragArea=positive(options.dragAreaM2,.68);
 const dragForceN=.5*airDensity*dragArea*speed*speed;
 const rolling=positive(options.rollingResistanceCoefficient,.012)*mass*9.81;
 const resistance= speed>.05 ? dragForceN+rolling : 0;
 forceX-=sign(vx||forceX)*resistance;
 const yawInertia=positive(options.yawInertiaKgM2,mass*(wheelbase*wheelbase+track*track)/12);
 const ax=forceX/mass,ay=forceY/mass,angularAcceleration=yawMoment/yawInertia;
 return Object.freeze({
  dtSeconds:dt,engineRpm,engineTorqueNm,clutch,gearbox,
  wheelTorquesNm:wheelTorques,wheels:Object.freeze(wheelResults),
  wheelLoadsN:loads.loadsN,totalNormalLoadN:loads.totalLoadN,
  forceX,forceY,yawMomentNm:yawMoment,
  accelerationXMps2:ax,accelerationYMps2:ay,
  yawAccelerationRadS2:angularAcceleration,
  dragForceN,rollingResistanceN:rolling,
  telemetry:Object.freeze({speedMps:speed,slipAngleRad:Math.atan2(vy,Math.max(.5,Math.abs(vx))),maxGripUtilization:Math.max(...wheelResults.map(w=>w.gripUtilization))})
 });
}
