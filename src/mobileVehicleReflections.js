const PROFILES=Object.freeze([
 Object.freeze({intensity:.115,exponent:3.4,sky:0x8faec8,ground:0x302d29}),
 Object.freeze({intensity:.085,exponent:3.8,sky:0x819bb1,ground:0x35312d}),
 Object.freeze({intensity:.055,exponent:4.2,sky:0x71869a,ground:0x393632})
]);
const uniformsByMaterial=new WeakMap();
export function getMobileReflectionProfile(qualityTier=0){return PROFILES[Math.max(0,Math.min(2,Math.round(Number.isFinite(qualityTier)?qualityTier:0)))];}
export function createMobileReflectionShaderPatch(){
 return `uniform float uMobileReflectionIntensity;
uniform float uMobileReflectionExponent;
uniform vec3 uMobileReflectionSky;
uniform vec3 uMobileReflectionGround;
float mobileReflectionFresnel=pow(1.0-clamp(abs(dot(normalize(normal),normalize(-vViewPosition))),0.0,1.0),uMobileReflectionExponent);
float mobileReflectionHorizon=smoothstep(-0.42,0.62,normal.y);
vec3 mobileReflectionTint=mix(uMobileReflectionGround,uMobileReflectionSky,mobileReflectionHorizon);
totalEmissiveRadiance+=mobileReflectionTint*mobileReflectionFresnel*uMobileReflectionIntensity;`;
}
export function configureMobileVehicleReflection(material,qualityTier=0){
 if(!material?.isMeshStandardMaterial&&!material?.isMeshPhysicalMaterial)return false;
 const profile=getMobileReflectionProfile(qualityTier);
 material.userData??={};
 if(!material.userData.mobileVehicleReflectionPatched){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   const patch=createMobileReflectionShaderPatch();
   if(!shader.fragmentShader.includes('#include <emissivemap_fragment>'))throw new Error('Three.js emissive shader chunk missing');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMobileReflectionIntensity;\nuniform float uMobileReflectionExponent;\nuniform vec3 uMobileReflectionSky;\nuniform vec3 uMobileReflectionGround;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+patch);
   const p=this.userData.mobileReflectionProfile;
   shader.uniforms.uMobileReflectionIntensity={value:p.intensity};
   shader.uniforms.uMobileReflectionExponent={value:p.exponent};
   shader.uniforms.uMobileReflectionSky={value:{r:((p.sky>>16)&255)/255,g:((p.sky>>8)&255)/255,b:(p.sky&255)/255}};
   shader.uniforms.uMobileReflectionGround={value:{r:((p.ground>>16)&255)/255,g:((p.ground>>8)&255)/255,b:(p.ground&255)/255}};
   uniformsByMaterial.set(this,shader.uniforms);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|macro-drift-mobile-reflection-grade-1';
  material.userData.mobileVehicleReflectionPatched=true;
  material.needsUpdate=true;
 }
 material.userData.mobileReflectionProfile=profile;
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms){
  uniforms.uMobileReflectionIntensity.value=profile.intensity;
  uniforms.uMobileReflectionExponent.value=profile.exponent;
  uniforms.uMobileReflectionSky.value.setRGB?.(((profile.sky>>16)&255)/255,((profile.sky>>8)&255)/255,(profile.sky&255)/255);
  uniforms.uMobileReflectionGround.value.setRGB?.(((profile.ground>>16)&255)/255,((profile.ground>>8)&255)/255,(profile.ground&255)/255);
 }
 return true;
}
export function applyMobileVehicleReflectionGrade(root,qualityTier=0){
 if(!root?.traverse)return 0;
 let count=0;
 root.traverse(object=>{
  if(!object?.isMesh)return;
  const materials=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);
  for(const material of materials){
   if((material?.isMeshStandardMaterial||material?.isMeshPhysicalMaterial)&&(Number(material.metalness)||0)>.12&&(Number(material.roughness)||0)<.9&&configureMobileVehicleReflection(material,qualityTier))count++;
  }
 });
 return count;
}
