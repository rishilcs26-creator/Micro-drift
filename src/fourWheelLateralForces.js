import {calculateProgressiveLateralForce} from './lateralTireForces.js';
import {stepLateralTireForceRelaxation} from './tireRelaxation.js';

const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Four-corner lateral tyre forces, ordered rear-left, front-left,
// rear-right, front-right to match suspension, loads and wheel telemetry.
export function calculateFourWheelLateralForces({
 longitudinalSpeed=0,lateralSpeed=0,yawRate=0,steerAngle=0,
 wheelbase=1.35,trackWidth=.96,mass=1.15,corneringStiffness=6,
 wheelLoads=[.25,.25,.25,.25],wheelLateralCapacities=[],wheelLongitudinalForces=[],
 previousLateralForces=null,dt=1/120,relaxationLength=.35,minimumRelaxationSpeed=3,
 gravity=9.81,airborne=false
}={}){
 const longitudinal=clamp(finite(longitudinalSpeed,0),-150,150);
 const lateral=clamp(finite(lateralSpeed,0),-150,150);
 const yaw=clamp(finite(yawRate,0),-20,20);
 const steer=clamp(finite(steerAngle,0),-1.2,1.2);
 const halfWheelbase=clamp(finite(wheelbase,1.35),.2,5)*.5;
 const halfTrack=clamp(finite(trackWidth,.96),.2,4)*.5;
 const vehicleMass=clamp(finite(mass,1.15),.01,10000);
 const stiffness=clamp(finite(corneringStiffness,6),0,60);
 const g=clamp(finite(gravity,9.81),.1,30);
 const rawLoads=Array.from({length:4},(_,i)=>Math.max(0,finite(wheelLoads?.[i],.25)));
 const loadTotal=rawLoads.reduce((sum,value)=>sum+value,0)||1;
 const normalizedLoads=rawLoads.map(value=>value/loadTotal);
 const corners=[
  {name:'rear-left',longitudinal:-halfWheelbase,lateral:-halfTrack,steer:0},
  {name:'front-left',longitudinal:halfWheelbase,lateral:-halfTrack,steer},
  {name:'rear-right',longitudinal:-halfWheelbase,lateral:halfTrack,steer:0},
  {name:'front-right',longitudinal:halfWheelbase,lateral:halfTrack,steer}
 ];
 const wheels=corners.map((corner,index)=>{
  const wheelLongitudinal=longitudinal+yaw*corner.lateral;
  const wheelLateral=lateral-yaw*corner.longitudinal;
  const localLongitudinal=wheelLongitudinal*Math.cos(corner.steer)+wheelLateral*Math.sin(corner.steer);
  const localLateral=-wheelLongitudinal*Math.sin(corner.steer)+wheelLateral*Math.cos(corner.steer);
  const loadShare=normalizedLoads[index];
  const wheelMass=vehicleMass*loadShare;
  const capacity=airborne?0:Math.max(0,finite(wheelLateralCapacities?.[index],0));
  const effectiveMu=wheelMass*g>1e-8?capacity/(wheelMass*g):0;
  const result=calculateProgressiveLateralForce(localLateral,{
   mass:wheelMass,corneringStiffness:stiffness,effectiveMu,gravity:g
  });
  const wheelLongitudinalForce=finite(wheelLongitudinalForces?.[index],0);
  const targetLateralForce=result.force;
  const relaxed=Array.isArray(previousLateralForces)&&previousLateralForces.length===4
   ?stepLateralTireForceRelaxation(previousLateralForces[index],targetLateralForce,localLongitudinal,dt,{relaxationLength,minimumTransportSpeed:minimumRelaxationSpeed,maxForce:capacity})
   :{force:targetLateralForce,response:1,timeConstant:0};
  const appliedLateralForce=relaxed.force;
  const chassisLongitudinalForce=wheelLongitudinalForce*Math.cos(corner.steer)-appliedLateralForce*Math.sin(corner.steer);
  const chassisLateralForce=wheelLongitudinalForce*Math.sin(corner.steer)+appliedLateralForce*Math.cos(corner.steer);
  const slipAngle=-Math.atan2(localLateral,Math.max(.5,Math.abs(localLongitudinal)));
  return Object.freeze({
   name:corner.name,load:loadShare,localLongitudinalSpeed:localLongitudinal,
   localLateralSpeed:localLateral,slipAngle,localLateralForce:appliedLateralForce,targetLateralForce,
   wheelLongitudinalForce,chassisLongitudinalForce,chassisLateralForce,gripLimit:capacity,
   utilization:capacity>1e-9?clamp(Math.abs(appliedLateralForce)/capacity,0,1):0,relaxationResponse:relaxed.response,timeConstant:relaxed.timeConstant,
   yawMoment:-(corner.longitudinal*chassisLateralForce-corner.lateral*chassisLongitudinalForce)
  });
 });
 const lateralForce=wheels.reduce((sum,wheel)=>sum+wheel.chassisLateralForce,0);
 const chassisLongitudinalForce=wheels.reduce((sum,wheel)=>sum+wheel.chassisLongitudinalForce,0);
 const longitudinalForceCorrection=wheels.reduce((sum,wheel)=>sum+wheel.chassisLongitudinalForce-wheel.wheelLongitudinalForce,0);
 const yawMoment=wheels.reduce((sum,wheel)=>sum+wheel.yawMoment,0);
 const relaxationError=Math.max(0,...wheels.map(wheel=>Math.abs(wheel.targetLateralForce-wheel.localLateralForce)));
 return Object.freeze({
  lateralForce,chassisLongitudinalForce,longitudinalForceCorrection,yawMoment,relaxationError,
  wheels:Object.freeze(wheels),
  wheelSlipAngles:Object.freeze(wheels.map(wheel=>wheel.slipAngle)),
  wheelLateralForces:Object.freeze(wheels.map(wheel=>wheel.localLateralForce)),
  wheelTargetLateralForces:Object.freeze(wheels.map(wheel=>wheel.targetLateralForce)),
  wheelLateralRelaxationResponse:Object.freeze(wheels.map(wheel=>wheel.relaxationResponse)),
  wheelLongitudinalForces:Object.freeze(wheels.map(wheel=>wheel.wheelLongitudinalForce)),
  wheelChassisLongitudinalForces:Object.freeze(wheels.map(wheel=>wheel.chassisLongitudinalForce)),
  wheelChassisLateralForces:Object.freeze(wheels.map(wheel=>wheel.chassisLateralForce)),
  wheelLateralUtilization:Object.freeze(wheels.map(wheel=>wheel.utilization))
 });
}
