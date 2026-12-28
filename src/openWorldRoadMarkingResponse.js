// Day/night and weather response for full-scale open-world road paint.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
export function sampleOpenWorldRoadMarkingResponse({nightBlend=0,wetness=0,rainIntensity=0}={}){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0,0,1);
 const wet=clamp(Number.isFinite(wetness)?wetness:0,0,1);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0,0,1);
 const moisture=Math.max(wet,rain*.82);
 return Object.freeze({
  nightBlend:night,
  wetness:moisture,
  emissiveIntensity:.015+night*.78+moisture*.075,
  roughness:.82-moisture*.43,
  wetTint:moisture*.14,
  visibility:1
 });
}
