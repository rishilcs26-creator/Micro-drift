// Simple combined-slip tyre force model for the full-scale simulation.
// First calibration model: linear slip response clipped by a friction ellipse.
// Units: N, radians, dimensionless slip ratio. Local +X is forward, +Y is left.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
const positive=(v,fallback)=>Number.isFinite(v)&&v>0?v:fallback;

export function calculateFullScaleTireForces({
 normalLoadN=0,frictionCoefficient=1,slipRatio=0,slipAngleRad=0,
 longitudinalStiffnessN=14000,corneringStiffnessNPerRad=65000,
 frictionEllipseExponent=2
}={}){
 const load=Math.max(0,finite(normalLoadN,0));
 const mu=Math.max(0,finite(frictionCoefficient,0));
 const limit=mu*load;
 if(limit<=0)return Object.freeze({longitudinalForceN:0,lateralForceN:0,gripLimitN:limit,utilization:0,scale:0});
 const kx=positive(longitudinalStiffnessN,14000);
 const ky=positive(corneringStiffnessNPerRad,65000);
 const sx=clamp(finite(slipRatio,0),-3,3);
 const alpha=clamp(finite(slipAngleRad,0),-1.2,1.2);
 const requestedX=kx*sx;
 const requestedY=-ky*Math.tan(alpha);
 const exponent=clamp(finite(frictionEllipseExponent,2),1,4);
 const normalizedX=Math.abs(requestedX)/limit;
 const normalizedY=Math.abs(requestedY)/limit;
 const utilization=Math.pow(Math.pow(normalizedX,exponent)+Math.pow(normalizedY,exponent),1/exponent);
 const scale=utilization>1?1/utilization:1;
 return Object.freeze({
  longitudinalForceN:requestedX*scale,
  lateralForceN:requestedY*scale,
  gripLimitN:limit,
  utilization:Math.min(1,utilization),
  scale
 });
}
