// Converts destination weather into restrained, mobile-friendly ground wetness controls.
const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
const smoothstep=(edge0,edge1,value)=>{
 const t=clamp((value-edge0)/(edge1-edge0));
 return t*t*(3-2*t);
};
export function sampleOpenWorldGroundMoisture(weather={}){
 const wetness=clamp(Number.isFinite(weather?.wetness)?weather.wetness:0);
 return Object.freeze({
  wetness,
  puddleIntensity:smoothstep(.16,.82,wetness)*.58,
  sheen:wetness*.62
 });
}
