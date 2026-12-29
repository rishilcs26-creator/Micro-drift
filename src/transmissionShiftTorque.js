// Smooth clutch torque-transfer envelope for automatic and manual gear changes.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function transmissionShiftTorqueFactor(remaining,duration=.18,{minimumTorque=.58,shape=1.35}={}){
 const total=Number.isFinite(duration)?Math.max(.02,duration):.18;
 const time=Number.isFinite(remaining)?clamp(remaining,0,total):0;
 if(time<=0)return 1;
 const floor=clamp(Number.isFinite(minimumTorque)?minimumTorque:.58,.25,1);
 const exponent=clamp(Number.isFinite(shape)?shape:1.35,.5,3);
 const progress=time/total;
 const pulse=Math.pow(Math.sin(Math.PI*progress),exponent);
 return clamp(1-(1-floor)*pulse,floor,1);
}
