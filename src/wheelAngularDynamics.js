// Four independent wheel-spin states and kinematic longitudinal slip.
// Wheel order: rear-left, front-left, rear-right, front-right.
// This is a bounded rotational submodel; suspension and chassis integration
// remain in MacroDriftEngine.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
export function stepWheelAngularDynamics(previousAngularVelocity=[],{
 dt=1/60,longitudinalSpeed=0,wheelRadius=.28,
 driveForceDemand=[],driveForces=[],brakeForceDemand=[],brakeForces=[],
 airborne=false,wheelInertia=.085,contactRelaxation=24,maxAngularSpeed=2200
}={}){
 const step=clamp(finite(dt,0),0,.1);
 const radius=clamp(finite(wheelRadius,.28),.08,1.2);
 const inertia=clamp(finite(wheelInertia,.085),.015,2);
 const relaxation=clamp(finite(contactRelaxation,24),0,80);
 const groundSpeed=clamp(finite(longitudinalSpeed,0),-150,150);
 const direction=Math.abs(groundSpeed)>.05?Math.sign(groundSpeed):1;
 const groundOmega=groundSpeed/radius;
 const omegaLimit=clamp(finite(maxAngularSpeed,2200),100,5000);
 const decay=Math.exp(-relaxation*step);
 const wheels=Array.from({length:4},(_,index)=>{
  const previous=clamp(finite(previousAngularVelocity?.[index],groundOmega),-omegaLimit,omegaLimit);
  const driveDemand=finite(driveForceDemand?.[index],0);
  const driveDelivered=finite(driveForces?.[index],0);
  const brakeDemand=Math.max(0,finite(brakeForceDemand?.[index],0));
  const brakeDelivered=Math.max(0,finite(brakeForces?.[index],0));
  const driveResidual=driveDemand-driveDelivered;
  const brakeResidual=Math.max(0,brakeDemand-brakeDelivered);
  const torqueResidual=(driveResidual-direction*brakeResidual)*radius;
  const angularAcceleration=torqueResidual/inertia;
  let angularVelocity=previous+angularAcceleration*step;
  if(!airborne)angularVelocity=groundOmega+(angularVelocity-groundOmega)*decay;
  angularVelocity=clamp(angularVelocity,-omegaLimit,omegaLimit);
  const slipRatio=clamp((angularVelocity*radius-groundSpeed)/Math.max(Math.abs(groundSpeed),1.5),-3,3);
  return Object.freeze({angularVelocity,angularAcceleration,spinRpm:angularVelocity*60/(2*Math.PI),slipRatio,driveTorqueResidual:driveResidual*radius,brakeTorqueResidual:brakeResidual*radius});
 });
 return Object.freeze(wheels);
}
