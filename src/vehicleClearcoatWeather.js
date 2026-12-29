const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function sampleVehicleClearcoatWeather({wetness=0,rainIntensity=0,baseClearcoat=1,baseRoughness=.2,baseEnvMapIntensity=1}={}){
 const wet=clamp(Number.isFinite(wetness)?wetness:0,0,1);
 const rain=clamp(Number.isFinite(rainIntensity)?rainIntensity:0,0,1);
 const response=wet*(.72+.28*rain);
 const coat=clamp(Number.isFinite(baseClearcoat)?baseClearcoat:1,0,1);
 const rough=clamp(Number.isFinite(baseRoughness)?baseRoughness:.2,.015,1);
 const env=clamp(Number.isFinite(baseEnvMapIntensity)?baseEnvMapIntensity:1,0,4);
 return Object.freeze({
  wetness:wet,rainIntensity:rain,
  clearcoat:clamp(coat+(1-coat)*response*.32,0,1),
  clearcoatRoughness:clamp(rough*(1-response*.78),.018,1),
  envMapIntensity:clamp(env+response*.42,0,4)
 });
}
