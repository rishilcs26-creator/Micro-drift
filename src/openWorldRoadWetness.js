// Weather-driven asphalt response: restrained wet sheen and broad grazing-angle highlights.
const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
export function sampleOpenWorldRoadWetnessResponse({wetness=0,rainIntensity=0,nightBlend=0}={}){
 const wet=clamp(Number.isFinite(wetness)?wetness:0);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0);
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0);
 const saturation=clamp(wet*.72+rain*.28);
 return Object.freeze({
  wetness:saturation,
  roughness:clamp(.86-saturation*.68,.16,.86),
  reflectionStrength:saturation*(.24+night*.34+rain*.12),
  puddleContrast:clamp((wet-.18)*.92+rain*.16),
  nightBlend:night
 });
}
