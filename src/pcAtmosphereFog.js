const clamp=(value,min,max)=>Math.min(max,Math.max(min,Number.isFinite(value)?value:min));

/**
 * Converts the atmospheric grade's density multiplier into a linear-fog range.
 * Weather and night factors preserve the established world behaviour; the PC
 * grade adds a restrained density response without changing fog colour or maps.
 */
export function applyPCAtmosphereFogRange({near=650,far=1180,mistIntensity=0,nightBlend=0,fogDensityScale=1}={}){
 const baseNear=Math.max(.1,Number.isFinite(near)?near:650);
 const baseFar=Math.max(baseNear+.1,Number.isFinite(far)?far:1180);
 const mist=clamp(mistIntensity,0,1),night=clamp(nightBlend,0,1);
 const density=clamp(fogDensityScale,.75,1.6);
 const weatherNear=baseNear*(1-mist*.1)*(1+night*.08);
 const weatherFar=baseFar*(1-mist*.22)*(1+night*.12);
 const depthScale=Math.sqrt(density);
 return Object.freeze({near:Math.max(.1,weatherNear/depthScale),far:Math.max(weatherNear+.1,weatherFar/density)});
}
