const PROFILES=Object.freeze([
 Object.freeze({windScale:1,transmissionScale:1,sunlightScale:1}),
 Object.freeze({windScale:.82,transmissionScale:.92,sunlightScale:.96}),
 Object.freeze({windScale:.64,transmissionScale:.84,sunlightScale:.9})
]);
export function getMobileFoliageQualityProfile(qualityTier=0){
 const tier=Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)));
 return PROFILES[tier];
}
export function scaleMobileFoliageMotion({windX=0,windZ=0,sway=0,qualityTier=0}={}){
 const p=getMobileFoliageQualityProfile(qualityTier);
 return Object.freeze({windX:(Number(windX)||0)*p.windScale,windZ:(Number(windZ)||0)*p.windScale,sway:(Number(sway)||0)*p.windScale});
}
export function scaleMobileLeafTransmission(baseTransmission=0,sunIntensity=1,qualityTier=0){
 const p=getMobileFoliageQualityProfile(qualityTier);
 const base=Math.max(0,Math.min(1,Number(baseTransmission)||0));
 const sun=Math.max(0,Math.min(1.25,Number(sunIntensity)||0));
 return base*sun*p.transmissionScale;
}
