// Progressive, deterministic drivetrain protection against excessive transmission temperature.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function transmissionTorqueProtection(temperature,{start=.72,limit=.82,minimumTorque=.55}={}){
 const temp=Number.isFinite(temperature)?temperature:0;
 const begin=clamp(Number.isFinite(start)?start:.72,.5,.9);
 const end=clamp(Number.isFinite(limit)?limit:.82,begin+.02,.98);
 const floor=clamp(Number.isFinite(minimumTorque)?minimumTorque:.55,.25,1);
 const severity=clamp((temp-begin)/(end-begin),0,1);
 return Object.freeze({torqueFactor:1-severity*(1-floor),severity,active:severity>0});
}
