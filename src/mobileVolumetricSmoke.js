const PROFILES=Object.freeze([
 Object.freeze({density:1.08,scatter:.48,edge:.58,opacity:.42}),
 Object.freeze({density:.96,scatter:.4,edge:.64,opacity:.38}),
 Object.freeze({density:.82,scatter:.32,edge:.7,opacity:.34})
]);
const uniformsByMaterial=new WeakMap();
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:min));
export function getMobileSmokeProfile(qualityTier=0){return PROFILES[Math.round(clamp(qualityTier,0,2))];}
export function createMobileSmokeShaderPatch(){
 return {
  vertexHeader:'attribute float aSmokeAge;\nattribute float aSmokeSeed;\nattribute float aSmokeScale;\nvarying float vMobileSmokeAge;\nvarying float vMobileSmokeSeed;',
  vertexColor:'vMobileSmokeAge=aSmokeAge;\nvMobileSmokeSeed=aSmokeSeed;',
  vertexSize:'gl_PointSize=size*aSmokeScale;',
  fragmentHeader:'varying float vMobileSmokeAge;\nvarying float vMobileSmokeSeed;\nuniform float uMobileSmokeDensity;\nuniform float uMobileSmokeScatter;\nuniform float uMobileSmokeEdge;\nuniform float uMobileSmokeLight;',
  fragmentBody:`vec2 mobileSmokeUv=gl_PointCoord*2.0-1.0;
float mobileSmokeRadius=dot(mobileSmokeUv,mobileSmokeUv);
if(mobileSmokeRadius>=1.0)discard;
float mobileSmokeNoise=sin((mobileSmokeUv.x+vMobileSmokeSeed)*8.0)*cos((mobileSmokeUv.y-vMobileSmokeSeed)*6.0);
float mobileSmokeCore=exp(-mobileSmokeRadius*uMobileSmokeDensity);
float mobileSmokeEdge=1.0-smoothstep(uMobileSmokeEdge,1.0,mobileSmokeRadius);
float mobileSmokeAge=1.0-smoothstep(.68,1.0,vMobileSmokeAge);
float mobileSmokeLit=clamp(uMobileSmokeScatter*uMobileSmokeLight,0.0,.8);
diffuseColor.a*=mobileSmokeCore*mobileSmokeEdge*mobileSmokeAge*(.88+mobileSmokeNoise*.06);
diffuseColor.rgb*=vec3(.72,.77,.82)+vec3(.32,.25,.18)*mobileSmokeLit;`
 };
}
function inject(source,anchor,addition){
 if(!source.includes(anchor))throw new Error('Expected Three.js smoke shader chunk missing: '+anchor);
 return source.replace(anchor,anchor+'\n'+addition);
}
export function configureMobileVolumetricSmoke(material,qualityTier=0){
 if(!material?.isPointsMaterial)return false;
 material.userData??={};
 if(!material.userData.mobileVolumetricSmokePatched){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   const patch=createMobileSmokeShaderPatch();
   shader.vertexShader=inject(shader.vertexShader,'#include <common>',patch.vertexHeader);
   shader.vertexShader=inject(shader.vertexShader,'#include <color_vertex>',patch.vertexColor);
   if(!shader.vertexShader.includes('gl_PointSize = size;'))throw new Error('Three.js point size assignment missing');
   shader.vertexShader=shader.vertexShader.replace('gl_PointSize = size;',patch.vertexSize);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <common>',patch.fragmentHeader);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <color_fragment>',patch.fragmentBody);
   const profile=this.userData.mobileSmokeProfile;
   shader.uniforms.uMobileSmokeDensity={value:profile.density};
   shader.uniforms.uMobileSmokeScatter={value:profile.scatter};
   shader.uniforms.uMobileSmokeEdge={value:profile.edge};
   shader.uniforms.uMobileSmokeLight={value:1};
   uniformsByMaterial.set(this,shader.uniforms);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|macro-drift-mobile-smoke-1';
  material.userData.mobileVolumetricSmokePatched=true;
  material.needsUpdate=true;
 }
 const profile=getMobileSmokeProfile(qualityTier);
 material.userData.mobileSmokeProfile=profile;
 material.opacity=profile.opacity;
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms){
  uniforms.uMobileSmokeDensity.value=profile.density;
  uniforms.uMobileSmokeScatter.value=profile.scatter;
  uniforms.uMobileSmokeEdge.value=profile.edge;
 }
 return true;
}
export function updateMobileVolumetricSmoke(material,{qualityTier=0,lightIntensity=1}={}){
 if(!material?.userData?.mobileVolumetricSmokePatched)return false;
 configureMobileVolumetricSmoke(material,qualityTier);
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms)uniforms.uMobileSmokeLight.value=clamp(lightIntensity,0,1.25);
 return true;
}
