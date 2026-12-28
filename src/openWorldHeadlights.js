// Headlamp output follows the day-night cycle and adapts gently to rain and mist.
const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
export function sampleOpenWorldHeadlights(nightBlend=0,rainIntensity=0,mistIntensity=0){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0);
 const mist=clamp(Number.isFinite(mistIntensity)?mistIntensity:0);
 const enabled=night>.035;
 return Object.freeze({
  enabled,
  spotIntensity:enabled?54*night*(1+rain*.08):0,
  range:Math.max(34,82-mist*22-rain*7),
  beamOpacity:enabled?.058*night*(1+mist*.22):0,
  emissiveIntensity:.12+1.65*night
 });
}
