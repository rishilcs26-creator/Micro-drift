const PROFILES=Object.freeze({
 standard:Object.freeze({intensity:.12,density:82,threshold:.993}),
 high:Object.freeze({intensity:.22,density:118,threshold:.989}),
 ultra:Object.freeze({intensity:.32,density:156,threshold:.985})
});
const PATCH_VERSION='pc-clearcoat-flakes-v1';
const uniformsByMaterial=new WeakMap();
export function getPCMetallicFlakeProfile(tier='standard'){
 return PROFILES[tier]||PROFILES.standard;
}
export function createPCMetallicFlakeShader(){
 return {
  vertexHeader:'varying vec3 vPcFlakeWorldPosition;',
  vertexBody:'vPcFlakeWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;',
  fragmentHeader:'varying vec3 vPcFlakeWorldPosition;\nuniform float pcFlakeIntensity;\nuniform float pcFlakeDensity;\nuniform float pcFlakeThreshold;',
  fragmentBody:`vec3 pcFlakeCell = floor(vPcFlakeWorldPosition * pcFlakeDensity);
float pcFlakeHash = fract(sin(dot(pcFlakeCell, vec3(127.1, 311.7, 74.7))) * 43758.5453);
float pcFlakeFacing = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
float pcFlakeGlint = step(pcFlakeThreshold, pcFlakeHash) * pow(clamp(pcFlakeFacing, 0.0, 1.0), 3.2);
totalEmissiveRadiance += vec3(1.0, 0.91, 0.78) * pcFlakeGlint * pcFlakeIntensity;`
 };
}
function inject(source,anchor,addition){
 if(!source.includes(anchor))throw new Error('Expected Three.js shader chunk missing: '+anchor);
 return source.replace(anchor,anchor+'\n'+addition);
}
export function configurePCMetallicFlakes(material,profile=getPCMetallicFlakeProfile()){
 if(!material?.isMeshPhysicalMaterial)return false;
 if(!material.userData)material.userData={};
 if(!material.userData.pcMetallicFlakesPatched){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   const patch=createPCMetallicFlakeShader();
   shader.vertexShader=inject(shader.vertexShader,'#include <common>',patch.vertexHeader);
   shader.vertexShader=inject(shader.vertexShader,'#include <begin_vertex>',patch.vertexBody);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <common>',patch.fragmentHeader);
   shader.fragmentShader=inject(shader.fragmentShader,'#include <emissivemap_fragment>',patch.fragmentBody);
   shader.uniforms.pcFlakeIntensity={value:this.userData.pcMetallicFlakeProfile.intensity};
   shader.uniforms.pcFlakeDensity={value:this.userData.pcMetallicFlakeProfile.density};
   shader.uniforms.pcFlakeThreshold={value:this.userData.pcMetallicFlakeProfile.threshold};
   uniformsByMaterial.set(this,shader.uniforms);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|'+PATCH_VERSION;
  material.userData.pcMetallicFlakesPatched=true;
  material.needsUpdate=true;
 }
 material.userData.pcMetallicFlakeProfile=profile;
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms){
  uniforms.pcFlakeIntensity.value=profile.intensity;
  uniforms.pcFlakeDensity.value=profile.density;
  uniforms.pcFlakeThreshold.value=profile.threshold;
 }
 return true;
}
export function applyPCMetallicFlakes(root,profile=getPCMetallicFlakeProfile()){
 if(!root?.traverse)return 0;
 let count=0;
 root.traverse(object=>{
  const materials=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);
  for(const material of materials){
   if(!material?.isMeshPhysicalMaterial)continue;
   const reflective=(Number(material.metalness)||0)>.18&&(Number(material.clearcoat)||0)>.35;
   if(reflective&&configurePCMetallicFlakes(material,profile))count++;
  }
 });
 return count;
}
