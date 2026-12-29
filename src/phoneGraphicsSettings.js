const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function normalizePhoneGraphicsMode(value){return value==='reduced'?'reduced':'auto';}
export function getPhoneGraphicsProfile(mode,devicePixelRatio=1){
 const dpr=clamp(Number.isFinite(devicePixelRatio)?devicePixelRatio:1,.5,3);
 if(normalizePhoneGraphicsMode(mode)==='reduced')return {pixelRatio:Math.min(dpr,.9),renderScale:.78,shadowTier:2};
 return {pixelRatio:Math.min(dpr,1.25),renderScale:1,shadowTier:0};
}
