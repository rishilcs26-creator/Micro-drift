// Approximate ideal-gas tyre pressure rise at constant tyre volume.
// Configured pressure is the cold gauge pressure at referenceTemperature.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function tirePressureAtTemperature(coldGaugePressure,temperature,{referenceTemperature=22,minPressure=12,maxPressure=45}={}){
 const cold=clamp(Number.isFinite(coldGaugePressure)?coldGaugePressure:26,minPressure,maxPressure);
 const temp=clamp(Number.isFinite(temperature)?temperature:referenceTemperature,-40,220);
 const referenceK=clamp((Number.isFinite(referenceTemperature)?referenceTemperature:22)+273.15,200,400);
 const currentK=clamp(temp+273.15,200,500);
 const absolutePressure=(cold+14.6959)*(currentK/referenceK);
 return clamp(absolutePressure-14.6959,minPressure,maxPressure);
}
