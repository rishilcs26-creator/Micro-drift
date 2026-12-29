const PROFILES=Object.freeze([
 Object.freeze({rippleCount:8,detailScale:1,puddleScale:1}),
 Object.freeze({rippleCount:5,detailScale:.76,puddleScale:.9}),
 Object.freeze({rippleCount:2,detailScale:.52,puddleScale:.78})
]);
export function getMobileRoadSurfaceProfile(qualityTier=0){
 return PROFILES[Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)))];
}
export function applyMobileRoadSurfaceProfile(uniforms,qualityTier=0){
 if(!uniforms)return false;
 const profile=getMobileRoadSurfaceProfile(qualityTier);
 if(uniforms.uRoadRippleCount)uniforms.uRoadRippleCount.value=profile.rippleCount;
 if(uniforms.uRoadDetailScale)uniforms.uRoadDetailScale.value=profile.detailScale;
 if(uniforms.uRoadPuddleContrast&&Number.isFinite(uniforms.uRoadPuddleContrast.value))uniforms.uRoadPuddleContrast.value=Math.min(uniforms.uRoadPuddleContrast.value,profile.puddleScale);
 return true;
}
