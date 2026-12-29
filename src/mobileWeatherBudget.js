const TIERS=Object.freeze([
 Object.freeze({rainCount:280,sprayCapacity:52,spraySize:.22,sprayOpacity:.52}),
 Object.freeze({rainCount:190,sprayCapacity:38,spraySize:.19,sprayOpacity:.46}),
 Object.freeze({rainCount:120,sprayCapacity:26,spraySize:.16,sprayOpacity:.4})
]);
export function getMobileWeatherParticleBudget(qualityTier=0){
 const tier=Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)));
 return TIERS[tier];
}
