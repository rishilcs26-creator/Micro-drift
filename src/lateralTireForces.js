const finite=(value,fallback)=>Number.isFinite(value)?value:fallback;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

// Smoothly saturates lateral tyre force at the available friction limit.
// Unlike a hard clamp, tanh avoids a sharp force-curve corner at peak grip.
export function calculateProgressiveLateralForce(lateralVelocity,{
 mass=1.15,corneringStiffness=2.8,effectiveMu=1,gravity=9.81
}={}){
 const velocity=finite(lateralVelocity,0);
 const safeMass=Math.max(.01,finite(mass,1.15));
 const stiffness=clamp(finite(corneringStiffness,2.8),0,30);
 const friction=clamp(finite(effectiveMu,1),0,4);
 const g=clamp(finite(gravity,9.81),.1,30);
 const limit=friction*safeMass*g;
 const requested=-velocity*safeMass*stiffness;
 if(limit<=1e-8||stiffness<=0)return Object.freeze({force:0,requestedForce:requested,gripLimit:limit,utilization:0});
 const force=limit*Math.tanh(requested/limit);
 return Object.freeze({force:clamp(force,-limit,limit),requestedForce:requested,gripLimit:limit,utilization:clamp(Math.abs(force)/limit,0,1)});
}
