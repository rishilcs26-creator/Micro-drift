const PROFILES=Object.freeze([
 Object.freeze({enabled:true,intensity:.48,threshold:1.12,radius:.55}),
 Object.freeze({enabled:true,intensity:.3,threshold:1.18,radius:.48}),
 Object.freeze({enabled:false,intensity:0,threshold:1.24,radius:.4})
]);
export function getMobileBloomProfile(qualityTier=0){
 return PROFILES[Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)))];
}
