const PROFILES=Object.freeze([
 Object.freeze({count:48,size:48,opacity:1}),
 Object.freeze({count:36,size:44,opacity:.9}),
 Object.freeze({count:24,size:40,opacity:.8})
]);
export function getMobileMistProfile(qualityTier=0){
 const tier=Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)));
 return PROFILES[tier];
}
export function getMistParticleCount({mobile=false,qualityTier=0,desktopCount=48}={}){
 return mobile?getMobileMistProfile(qualityTier).count:desktopCount;
}
