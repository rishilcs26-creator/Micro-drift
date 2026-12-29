const PROFILES=Object.freeze([
 Object.freeze({stars:220,size:3.8,opacity:1}),
 Object.freeze({stars:160,size:3.2,opacity:.92}),
 Object.freeze({stars:110,size:2.7,opacity:.84})
]);
export function getMobileNightSkyProfile(qualityTier=0){
 const tier=Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)));
 return PROFILES[tier];
}
export function getNightSkyStarCount({mobile=false,qualityTier=0,desktopCount=220}={}){
 return mobile?getMobileNightSkyProfile(qualityTier).stars:desktopCount;
}
