const PROFILES=Object.freeze([
 Object.freeze({enabled:true,intensity:.48,threshold:1.12,radius:.55,ssaoEnabled:true,ssaoIntensity:.72,ssaoRadius:.11,ssaoResolutionScale:.36,smaaEnabled:true}),
 Object.freeze({enabled:true,intensity:.3,threshold:1.18,radius:.48,ssaoEnabled:true,ssaoIntensity:.4,ssaoRadius:.085,ssaoResolutionScale:.27,smaaEnabled:true}),
 Object.freeze({enabled:false,intensity:0,threshold:1.24,radius:.4,ssaoEnabled:false,ssaoIntensity:0,ssaoRadius:.06,ssaoResolutionScale:.2,smaaEnabled:false})
]);
export function getMobileBloomProfile(qualityTier=0){
 return PROFILES[Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)))];
}
