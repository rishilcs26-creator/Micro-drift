const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Analytic integration of a damped yaw-rate state under approximately constant
// tyre yaw moment over the fixed physics substep.
export function stepYawDynamics(previousYawRate=0,yawMoment=0,dt=1/120,{
 yawInertia=.26,damping=.18,maxYawRate=8
}={}){
 const step=clamp(finite(dt,0),0,.1);
 const inertia=clamp(finite(yawInertia,.26),.01,100000);
 const decayRate=clamp(finite(damping,.18),0,20);
 const maximum=clamp(finite(maxYawRate,8),.1,30);
 const previous=clamp(finite(previousYawRate,0),-maximum,maximum);
 const moment=clamp(finite(yawMoment,0),-1e6,1e6);
 const angularAcceleration=moment/inertia;
 let yawRate,yawDelta;
 if(step===0){
  yawRate=previous;yawDelta=0;
 }else if(decayRate<1e-6){
  yawRate=previous+angularAcceleration*step;
  yawDelta=previous*step+.5*angularAcceleration*step*step;
 }else{
  const decay=Math.exp(-decayRate*step);
  const oneMinusDecay=1-decay;
  yawRate=previous*decay+(angularAcceleration/decayRate)*oneMinusDecay;
  yawDelta=previous*oneMinusDecay/decayRate+
   angularAcceleration*(step/decayRate-oneMinusDecay/(decayRate*decayRate));
 }
 const boundedRate=clamp(yawRate,-maximum,maximum);
 if(boundedRate!==yawRate)yawDelta=clamp((previous+boundedRate)*.5*step,-maximum*step,maximum*step);
 else yawDelta=clamp(yawDelta,-maximum*step,maximum*step);
 return Object.freeze({
  yawRate:boundedRate,yawDelta,
  yawAcceleration:angularAcceleration-decayRate*previous,
  yawMoment:moment,yawInertia:inertia
 });
}
