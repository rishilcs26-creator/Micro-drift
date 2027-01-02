const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
const smoothstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>Math.round(a*(1-t)+b*t);
const mixHex=(a,b,t)=>{const c=shift=>mix((a>>shift)&255,(b>>shift)&255,t);return(c(16)<<16)|(c(8)<<8)|c(0);};
const PROFILES=Object.freeze({
 standard:Object.freeze({key:1.025,ambient:.985,fill:.94,warmth:.68,shadowSoftness:1.12}),
 high:Object.freeze({key:1.045,ambient:.97,fill:.9,warmth:.78,shadowSoftness:1}),
 ultra:Object.freeze({key:1.065,ambient:.955,fill:.86,warmth:.86,shadowSoftness:.9})
});
/**
 * PC cinematic light balance layered over the existing open-world day/night cycle.
 * Preserves the world sampler's direction and hue while refining key/fill separation,
 * symmetric sunrise/sunset warmth and weather attenuation. Values are deliberately bounded.
 */
export function samplePCCinematicLighting({profile='high',sunHeight=0,rainIntensity=0,mistIntensity=0,sunColor=0xffdfad,fillColor=0xb9d0e3}={}){
 const tier=PROFILES[profile]||PROFILES.high;
 const elevation=Number.isFinite(sunHeight)?clamp(sunHeight,-1,1):1;
 const rain=Number.isFinite(rainIntensity)?clamp(rainIntensity):0;
 const mist=Number.isFinite(mistIntensity)?clamp(mistIntensity):0;
 // Solar elevation is symmetric around the horizon: both sunrise and sunset receive warmth.
 // Deep night and high noon stay neutral instead of inheriting a one-sided dawn tint.
 const horizonProximity=1-Math.abs(elevation);
 const golden=smoothstep(.72,.94,horizonProximity);
 const veil=clamp(rain*.18+mist*.3,0,.42);
 const warmth=clamp(golden*tier.warmth,0,.86);
 const keyScale=clamp(tier.key*(1-veil*.22),.82,1.08);
 const ambientScale=clamp(tier.ambient+veil*.12,.94,1.08);
 const fillScale=clamp(tier.fill*(1-veil*.16),.72,1.02);
 return Object.freeze({
  keyScale,ambientScale,fillScale,
  sunColor:mixHex(sunColor,0xffa36d,warmth),
  fillColor:mixHex(fillColor,0x7189ad,golden*.18+veil*.12),
  shadowSoftness:tier.shadowSoftness*(1+veil*.22),
  goldenHour:golden,horizonProximity,weatherVeil:veil
 });
}
