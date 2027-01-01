const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;

/**
 * Exact critically-damped second-order response for a chassis attitude axis.
 * Angles are radians and rates radians/second. The closed-form step is
 * stable for large frame deltas and does not overshoot a constant target.
 */
export function stepChassisAttitude(angle,rate,target,dt,{
 naturalFrequency=7,maxAngle=.22,maxRate=2.5
}={}){
 const x=finite(angle,0),v=finite(rate,0),goal=clamp(finite(target,0),-Math.abs(maxAngle),Math.abs(maxAngle));
 const step=clamp(finite(dt,0),0,.1);
 const omega=clamp(finite(naturalFrequency,7),.5,24);
 const angleLimit=clamp(Math.abs(finite(maxAngle,.22)),.01,.6);
 const rateLimit=clamp(Math.abs(finite(maxRate,2.5)),.1,12);
 if(step===0)return Object.freeze({angle:clamp(x,-angleLimit,angleLimit),rate:clamp(v,-rateLimit,rateLimit),target:goal});
 const error=x-goal;
 const velocityTerm=v+omega*error;
 const decay=Math.exp(-omega*step);
 const nextError=(error+velocityTerm*step)*decay;
 const nextRate=(v-omega*velocityTerm*step)*decay;
 const nextAngle=clamp(goal+nextError,-angleLimit,angleLimit);
 const boundedRate=clamp(nextRate,-rateLimit,rateLimit);
 return Object.freeze({angle:nextAngle,rate:boundedRate,target:goal});
}
