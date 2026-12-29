const PROFILES=Object.freeze({
 standard:Object.freeze({steps:12,scale:.012}),
 high:Object.freeze({steps:20,scale:.018}),
 ultra:Object.freeze({steps:28,scale:.024})
});
const PATCH_VERSION='pc-parallax-occlusion-v1';
const uniformsByMaterial=new WeakMap();
export function getPCParallaxProfile(tier='standard'){
 return PROFILES[tier]||PROFILES.standard;
}
export function createPCParallaxUniformPatch(){
 return `#ifdef USE_MAP\nuniform float pcPomScale;\nuniform int pcPomSteps;\nuniform sampler2D pcPomHeightMap;\n#endif`;
}
export function createPCParallaxFragmentPatch(){
 return `#ifdef USE_MAP
vec2 pcPomUv = vMapUv;
vec3 pcPomDp1 = dFdx(vViewPosition);
vec3 pcPomDp2 = dFdy(vViewPosition);
vec2 pcPomDuv1 = dFdx(vMapUv);
vec2 pcPomDuv2 = dFdy(vMapUv);
vec3 pcPomN = normalize(cross(pcPomDp1, pcPomDp2));
vec3 pcPomDp2Perp = cross(pcPomDp2, pcPomN);
vec3 pcPomDp1Perp = cross(pcPomN, pcPomDp1);
vec3 pcPomT = pcPomDp2Perp * pcPomDuv1.x + pcPomDp1Perp * pcPomDuv2.x;
vec3 pcPomB = pcPomDp2Perp * pcPomDuv1.y + pcPomDp1Perp * pcPomDuv2.y;
float pcPomInvMax = inversesqrt(max(dot(pcPomT, pcPomT), dot(pcPomB, pcPomB)));
mat3 pcPomTBN = mat3(pcPomT * pcPomInvMax, pcPomB * pcPomInvMax, pcPomN);
vec3 pcPomViewTS = normalize(transpose(pcPomTBN) * normalize(-vViewPosition));
float pcPomLayerCount = mix(float(pcPomSteps), 8.0, clamp(abs(pcPomViewTS.z), 0.0, 1.0));
float pcPomLayerDepth = 1.0 / pcPomLayerCount;
vec2 pcPomDelta = (pcPomViewTS.xy / max(abs(pcPomViewTS.z), 0.12)) * pcPomScale / pcPomLayerCount;
float pcPomCurrentLayer = 0.0;
float pcPomSampleHeight = 1.0 - texture2D(pcPomHeightMap, pcPomUv).r;
for (int pcPomIndex = 0; pcPomIndex < 32; pcPomIndex++) {
 if (pcPomIndex >= pcPomSteps || pcPomCurrentLayer >= pcPomSampleHeight) break;
 pcPomUv -= pcPomDelta;
 pcPomCurrentLayer += pcPomLayerDepth;
 pcPomSampleHeight = 1.0 - texture2D(pcPomHeightMap, pcPomUv).r;
}
vec2 pcPomPreviousUv = pcPomUv + pcPomDelta;
float pcPomAfterDepth = pcPomSampleHeight - pcPomCurrentLayer;
float pcPomBeforeDepth = (1.0 - texture2D(pcPomHeightMap, pcPomPreviousUv).r) - (pcPomCurrentLayer - pcPomLayerDepth);
float pcPomDepthDifference = pcPomAfterDepth - pcPomBeforeDepth;
float pcPomBlend = abs(pcPomDepthDifference) > 0.00001 ? clamp(pcPomAfterDepth / pcPomDepthDifference, 0.0, 1.0) : 0.0;
pcPomUv = mix(pcPomUv, pcPomPreviousUv, pcPomBlend);
#define vMapUv pcPomUv
#define vNormalMapUv pcPomUv
#define vRoughnessMapUv pcPomUv
#define vMetalnessMapUv pcPomUv
#define vAoMapUv pcPomUv
#define vEmissiveMapUv pcPomUv
#define vBumpMapUv pcPomUv
#define vClearcoatMapUv pcPomUv
#define vClearcoatNormalMapUv pcPomUv
#define vClearcoatRoughnessMapUv pcPomUv
#define vSheenColorMapUv pcPomUv
#define vSheenRoughnessMapUv pcPomUv
#define vIridescenceMapUv pcPomUv
#define vIridescenceThicknessMapUv pcPomUv
#define vSpecularColorMapUv pcPomUv
#define vSpecularIntensityMapUv pcPomUv
#define vTransmissionMapUv pcPomUv
#define vThicknessMapUv pcPomUv
#endif`;
}
export function configurePCParallaxOcclusion(material,profile=getPCParallaxProfile()){
 if(!material?.isMeshStandardMaterial&&!material?.isMeshPhysicalMaterial)return false;
 if(!material.map||!material.userData?.pcHeightMap)return false;
 if(!material.userData)material.userData={};
 if(!material.userData.pcParallaxOcclusionPatched){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   if(!shader.fragmentShader.includes('#include <uv_pars_fragment>')||!shader.fragmentShader.includes('#include <map_fragment>'))throw new Error('Three.js UV or map shader chunk missing for parallax occlusion mapping');
   shader.fragmentShader=shader.fragmentShader.replace('#include <uv_pars_fragment>','#include <uv_pars_fragment>\n'+createPCParallaxUniformPatch());
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',createPCParallaxFragmentPatch()+'\n#include <map_fragment>');
   shader.uniforms.pcPomScale={value:this.userData.pcParallaxProfile.scale};
   shader.uniforms.pcPomSteps={value:this.userData.pcParallaxProfile.steps};\n   shader.uniforms.pcPomHeightMap={value:this.userData.pcHeightMap};
   uniformsByMaterial.set(this,shader.uniforms);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|'+PATCH_VERSION;
  material.userData.pcParallaxOcclusionPatched=true;
  material.needsUpdate=true;
 }
 material.userData.pcParallaxProfile=profile;
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms){
  uniforms.pcPomHeightMap.value=material.userData.pcHeightMap;
  uniforms.pcPomScale.value=profile.scale;
  uniforms.pcPomSteps.value=profile.steps;
 }
 return true;
}
export function applyPCParallaxOcclusion(root,profile=getPCParallaxProfile()){
 if(!root?.traverse)return 0;
 let count=0;
 root.traverse(object=>{
  const materials=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);
  for(const material of materials){
   if(material?.userData?.pcParallaxOcclusionPatched&&configurePCParallaxOcclusion(material,profile))count++;
  }
 });
 return count;
}
