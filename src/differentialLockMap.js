// Adaptive limited-slip differential target map.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,f)=>Number.isFinite(v)?v:f;
export function adaptiveDifferentialLockTarget({throttle=0,slipAngle=0,drifting=false,differentialStrength=.72,speed=0,steer=0}={},options={}){
 const strength=clamp(finite(differentialStrength,.72),0,1.2),pedal=clamp(finite(throttle,0),0,1),slip=clamp(Math.abs(finite(slipAngle,0)),0,1.5),velocity=Math.abs(finite(speed,0)),steering=clamp(Math.abs(finite(steer,0)),0,1);
 const base=clamp(strength*(.18+.52*pedal+.22*clamp(slip,0,1)+(drifting?.22:0)),0,.9);
 const start=clamp(finite(options.speedStart,12),2,45),fade=clamp(finite(options.speedFade,.018),0,.08),minimum=clamp(finite(options.highSpeedFloor,.38),.15,1);
 const speedFactor=clamp(1-Math.max(0,velocity-start)*fade,minimum,1),steeringFactor=clamp(1-steering*clamp(finite(options.steeringReduction,.16),0,.35),.65,1);
 return Object.freeze({target:clamp(base*speedFactor*steeringFactor,0,.9),base,speedFactor,steeringFactor});
}
