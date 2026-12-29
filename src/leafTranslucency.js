// Bounded thin-leaf backlighting response from daylight and atmospheric attenuation.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function sampleLeafTransmission({sunIntensity=0,nightBlend=1,rainIntensity=0,mistIntensity=0}={}){
 const sun=clamp(Number.isFinite(sunIntensity)?sunIntensity/3.4:0,0,1);
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:1,0,1);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0,0,1);
 const mist=clamp(Number.isFinite(mistIntensity)?mistIntensity:0,0,1);
 return clamp(.08+sun*(1-night)*.43*(1-rain*.48-mist*.28),.08,.51);
}
