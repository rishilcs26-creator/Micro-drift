const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
const smoothstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const mix=(a,b,t)=>Math.round(a*(1-t)+b*t);
const mixHex=(a,b,t)=>{const c=s=>mix((a>>s)&255,(b>>s)&255,t);return(c(16)<<16)|(c(8)<<8)|c(0);};

/**
 * Subtle PC-only atmospheric grade driven by the existing world lighting cycle.
 * Keeps fog colour coherent with dawn/day/night and increases aerial perspective
 * gently in wet or misty weather. It never changes geometry or material maps.
 */
export function samplePCAtmosphereGrade({sunHeight=0,rainIntensity=0,mistIntensity=0}={}){
 const elevation=Number.isFinite(sunHeight)?clamp(sunHeight,-1,1):1;
 const sun=(elevation+1)*.5;
 const rain=Number.isFinite(rainIntensity)?clamp(rainIntensity):0;
 const mist=Number.isFinite(mistIntensity)?clamp(mistIntensity):0;
 const daylight=smoothstep(.34,.66,sun);
 // Treat both horizon crossings alike; noon and deep night remain neutral.
 const horizonProximity=1-Math.abs(elevation);
 const golden=smoothstep(.72,.94,horizonProximity);
 const night=1-daylight;
 const weatherVeil=clamp(rain*.24+mist*.34,0,.48);
 const exposure=clamp(.91+daylight*.25+golden*.035-weatherVeil*.13,.78,1.22);
 const nightFog=0x17283b,dayFog=0x74828a,dawnFog=0xb58a70;
 const fogColor=mixHex(mixHex(nightFog,dayFog,daylight),dawnFog,golden*.42);
 return Object.freeze({exposure,fogColor,daylight,goldenHour:golden,night,weatherVeil,
  fogDensityScale:1+weatherVeil*.72,fogTintStrength:golden*.24,contrast:1+daylight*.025-weatherVeil*.035});
}
