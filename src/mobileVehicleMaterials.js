const PROFILES=Object.freeze({
  ultra:Object.freeze({density:34,threshold:.978,intensity:.12,fadeStart:18,fadeEnd:68}),
  high:Object.freeze({density:25,threshold:.984,intensity:.085,fadeStart:16,fadeEnd:58}),
  standard:Object.freeze({density:17,threshold:.989,intensity:.055,fadeStart:12,fadeEnd:44})
});
const uniformsByMaterial=new WeakMap();
const clamp=(value,min,max)=>Math.min(max,Math.max(min,Number.isFinite(value)?value:min));
export function getMobilePaintProfile(qualityTier=0){
 return PROFILES[qualityTier>=2?'standard':qualityTier===1?'high':'ultra'];
}
export function createMobilePaintShaderPatch(){
 return {
  vertexHeader:'varying vec3 vMobilePaintWorldPosition;',
  vertexBody:'vMobilePaintWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;',
  fragmentHeader:`varying vec3 vMobilePaintWorldPosition;
uniform float uMobileFlakeDensity;
uniform float uMobileFlakeThreshold;
uniform float uMobileFlakeIntensity;
uniform float uMobileFlakeFadeStart;
uniform float uMobileFlakeFadeEnd;
float mobilePaintHash(vec3 p){
 return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);
}`,
  fragmentBody:`vec3 mobilePaintCell=floor(vMobilePaintWorldPosition*uMobileFlakeDensity);
float mobilePaintSeed=mobilePaintHash(mobilePaintCell);
float mobilePaintGlint=smoothstep(uMobileFlakeThreshold,1.0,mobilePaintSeed);
float mobilePaintDistance=length(vMobilePaintWorldPosition-cameraPosition);
float mobilePaintFade=1.0-smoothstep(uMobileFlakeFadeStart,uMobileFlakeFadeEnd,mobilePaintDistance);
float mobilePaintFresnel=pow(1.0-clamp(abs(dot(normalize(normal),normalize(-vViewPosition))),0.0,1.0),1.7);
totalEmissiveRadiance+=vec3(1.0,0.9,0.76)*mobilePaintGlint*mobilePaintFade*(0.22+0.78*mobilePaintFresnel)*uMobileFlakeIntensity;`
 };
}
function inject(source,anchor,addition){
 if(!source.includes(anchor))throw new Error('Expected Three.js shader chunk missing: '+anchor);
 return source.replace(anchor,anchor+'\n'+addition);
}
export function configureMobileMetallicFlakes(material,profile=getMobilePaintProfile()){
 if(!material?.isMeshPhysicalMaterial&&!material?.isMeshStandardMaterial)return false;
 material.userData??={};
 if(!material.userData.mobileMetallicFlakesPatched){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   const patch=createMobilePaintShaderPatch();
   shader.vertexShader=inject(shader.vertexShader,'#include <common>',patch.vertexHeader);
   shader.vertexShader=inject(shader.vertexShader,'#include <begin_vertex>',patch.vertexBody);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <common>',patch.fragmentHeader);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <emissivemap_fragment>',patch.fragmentBody);
   const p=this.userData.mobileMetallicFlakeProfile;
   shader.uniforms.uMobileFlakeDensity={value:p.density};
   shader.uniforms.uMobileFlakeThreshold={value:p.threshold};
   shader.uniforms.uMobileFlakeIntensity={value:p.intensity};
   shader.uniforms.uMobileFlakeFadeStart={value:p.fadeStart};
   shader.uniforms.uMobileFlakeFadeEnd={value:p.fadeEnd};
   uniformsByMaterial.set(this,shader.uniforms);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|macro-drift-mobile-metallic-flakes-1';
  material.userData.mobileMetallicFlakesPatched=true;
  material.needsUpdate=true;
 }
 material.userData.mobileMetallicFlakeProfile=profile;
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms){
  uniforms.uMobileFlakeDensity.value=profile.density;
  uniforms.uMobileFlakeThreshold.value=profile.threshold;
  uniforms.uMobileFlakeIntensity.value=profile.intensity;
  uniforms.uMobileFlakeFadeStart.value=profile.fadeStart;
  uniforms.uMobileFlakeFadeEnd.value=profile.fadeEnd;
 }
 return true;
}
export function applyMobileMetallicFlakes(root,qualityTier=0){
 if(!root?.traverse)return 0;
 const profile=getMobilePaintProfile(qualityTier);
 let count=0;
 root.traverse(object=>{
  if(!object?.isMesh)return;
  const materials=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);
  for(const material of materials){
   if(!material?.isMeshPhysicalMaterial&&!material?.isMeshStandardMaterial)continue;
   if((Number(material.metalness)||0)>.12&&(Number(material.roughness)||0)<.9&&configureMobileMetallicFlakes(material,profile))count++;
  }
 });
 return count;
}
