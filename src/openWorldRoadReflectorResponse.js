// Environmental response for roadside reflective delineator faces.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function sampleOpenWorldRoadReflectorResponse({nightBlend=0,rainIntensity=0,mistIntensity=0,wetness=0}={}){
 const night=clamp(Number.isFinite(nightBlend)?nightBlend:0,0,1);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0,0,1);
 const mist=clamp(Number.isFinite(mistIntensity)?mistIntensity:0,0,1);
 const wet=clamp(Number.isFinite(wetness)?wetness:0,0,1);
 const moisture=Math.max(wet,rain*.85);
 const atmosphericDemand=Math.max(mist*.28,rain*.12);
 return Object.freeze({
  emissiveIntensity:clamp(.012+night*1.32+atmosphericDemand*.34+moisture*.12,.012,2.4),
  roughness:clamp(.42-moisture*.24,.12,.9),
  tint:night>.55?0xf0e9d8:night>.18?0xd9e0e2:0xc9c9c2
 });
}
