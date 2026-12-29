// Subtle multi-scale mineral aggregate for asphalt. This is a procedural microdetail layer,
// not a replacement for scanned road textures or geometric displacement.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function normalizeRoadAggregateSettings({strength=.22,scale=185}={}){
  return Object.freeze({strength:clamp(Number.isFinite(strength)?strength:.22,0,.42),scale:clamp(Number.isFinite(scale)?scale:185,40,320)});
}
export function applyRoadAggregateMicrodetail(material,settings={}){
  if(!material||typeof material!=='object')throw new TypeError('A road material is required');
  const profile=normalizeRoadAggregateSettings(settings);
  material.onBeforeCompile=shader=>{
    shader.uniforms.uRoadAggregateStrength={value:profile.strength};
    shader.uniforms.uRoadAggregateScale={value:profile.scale};
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float uRoadAggregateStrength;\nuniform float uRoadAggregateScale;\nvarying vec2 vRoadAggregateUv;\nfloat roadAggregateHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}');
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRoadAggregateUv;');
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvRoadAggregateUv=uv;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment','#include <roughnessmap_fragment');
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nvec2 aggregateCell=floor(vRoadAggregateUv*uRoadAggregateScale);\nfloat aggregateA=roadAggregateHash(aggregateCell);\nfloat aggregateB=roadAggregateHash(aggregateCell+vec2(1.7,3.1));\nfloat aggregate= mix(aggregateA,aggregateB,.5);\nfloat aggregateGrain=(aggregate-.5)*uRoadAggregateStrength;\ndiffuseColor.rgb*=1.0+aggregateGrain*.22;\nroughnessFactor=clamp(roughnessFactor+aggregateGrain*.16,.35,1.0);');
  };
  material.customProgramCacheKey=()=> 'road-aggregate-microdetail-v1-'+profile.strength.toFixed(3)+'-'+profile.scale.toFixed(1);
  material.userData={...(material.userData||{}),roadAggregateMicrodetail:profile};
  material.needsUpdate=true;
  return profile;
}
