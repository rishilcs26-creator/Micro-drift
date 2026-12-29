// Sparse view-dependent metallic flakes layered over the existing physical clearcoat.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function normalizeClearcoatFlakeSettings({density=145,intensity=.34}={}){
  return Object.freeze({
    density:clamp(Number.isFinite(density)?density:145,45,260),
    intensity:clamp(Number.isFinite(intensity)?intensity:.34,0,.7)
  });
}
export function applyAutomotiveClearcoatFlakes(material,settings={}){
  if(!material||typeof material!=='object')throw new TypeError('A paint material is required');
  const profile=normalizeClearcoatFlakeSettings(settings);
  const previous=material.onBeforeCompile;
  material.onBeforeCompile=shader=>{
    if(typeof previous==='function')previous(shader);
    shader.uniforms.uClearcoatFlakeDensity={value:profile.density};
    shader.uniforms.uClearcoatFlakeIntensity={value:profile.intensity};
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vClearcoatFlakeWorldPosition;');
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvClearcoatFlakeWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uClearcoatFlakeDensity;\nuniform float uClearcoatFlakeIntensity;\nvarying vec3 vClearcoatFlakeWorldPosition;\nfloat clearcoatFlakeHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}');
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nvec3 flakeCell=floor(vClearcoatFlakeWorldPosition*uClearcoatFlakeDensity*.01);\nfloat flakeSeed=clearcoatFlakeHash(flakeCell);\nfloat flakeFacing=pow(1.0-abs(dot(normalize(normal),normalize(vViewPosition))),2.0);\nfloat flakeMask=smoothstep(.986,.999,flakeSeed)*flakeFacing;\ntotalEmissiveRadiance+=vec3(1.0,.86,.64)*flakeMask*uClearcoatFlakeIntensity;');
  };
  material.customProgramCacheKey=()=> 'automotive-clearcoat-flakes-v1-'+profile.density.toFixed(1)+'-'+profile.intensity.toFixed(3);
  material.userData={...(material.userData||{}),automotiveClearcoatFlakes:profile};
  material.needsUpdate=true;
  return profile;
}
