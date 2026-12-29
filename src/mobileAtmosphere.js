const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:min));
const mix=(a,b,t)=>Math.round(a*(1-t)+b*t);
const mixHex=(a,b,t)=>{const c=s=>mix((a>>s)&255,(b>>s)&255,t);return(c(16)<<16)|(c(8)<<8)|c(0);};
const TIERS=Object.freeze([
 Object.freeze({density:.82,contrast:.045,exposure:1.025,veil:.72}),
 Object.freeze({density:1,contrast:.035,exposure:1,veil:.82}),
 Object.freeze({density:1.12,contrast:.025,exposure:.985,veil:.92})
]);
/** Adaptive atmospheric grade for the mobile forward renderer; no post-processing pass. */
export function sampleMobileAtmosphereGrade({baseFogColor=0x74828a,baseBackgroundColor=0x344b5c,near=650,far=1180,sunHeight=0,nightBlend=0,rainIntensity=0,mistIntensity=0,qualityTier=0}={}){
 const tier=TIERS[clamp(Math.round(qualityTier),0,2)];
 const baseNear=Number.isFinite(near)?Math.max(.1,near):650;
 const baseFar=Number.isFinite(far)?Math.max(baseNear+.1,far):Math.max(baseNear+.1,1180);
 const rain=clamp(rainIntensity),mist=clamp(mistIntensity),night=clamp(nightBlend);
 const sun=clamp((sunHeight+1)*.5);
 const daylight=clamp((sun-.28)/.42);
 const golden=clamp(1-Math.abs(sun-.56)/.22);
 const weatherVeil=clamp(rain*.18+mist*.34,0,.5);
 const nearScale=(1-mist*.1)*(1+night*.08);
 const farScale=(1-mist*.22)*(1+night*.12);
 const densityScale=1+weatherVeil*tier.density;
 const fogColor=mixHex(mixHex(baseFogColor,0x9eabb5,mist*.2),0x17283b,night*.64);
 const warmFog=mixHex(fogColor,0xb58a70,golden*(1-night)*.12);
 const backgroundColor=mixHex(mixHex(baseBackgroundColor,0x9eabb5,mist*.12),0x17283b,night*.58);
 const exposure=clamp(tier.exposure+daylight*.12+golden*.018-weatherVeil*.09,.84,1.16);
 return Object.freeze({
  near:Math.max(.1,baseNear*nearScale/Math.sqrt(densityScale)),
  far:Math.max(baseNear+.1,baseFar*farScale/densityScale),
  fogColor:warmFog,backgroundColor,
  exposure,weatherVeil,contrast:1+tier.contrast*daylight-weatherVeil*.035
 });
}
