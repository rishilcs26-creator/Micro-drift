// World-space mineral breakup and damp sheen for narrow mountain-pool rock waterlines.
const REQUIRED_SHADER_CHUNKS = Object.freeze({
 vertex: ['#include <common>', '#include <begin_vertex>'],
 fragment: ['#include <common>', '#include <roughnessmap_fragment>', '#include <color_fragment>']
});

function hasExactlyOneChunk(source, chunk) {
 return typeof source === 'string' && source.split(chunk).length === 2;
}

function replaceChunk(source, chunk, injection) {
 return source.replace(chunk, chunk + '\\n' + injection);
}

export function registerMountainWetRockMaterial(material){
 if(!material||typeof material!=='object')throw new TypeError('A Three.js material is required');
 material.onBeforeCompile=shader=>{
  const chunksValid =
   REQUIRED_SHADER_CHUNKS.vertex.every(chunk=>hasExactlyOneChunk(shader.vertexShader,chunk)) &&
   REQUIRED_SHADER_CHUNKS.fragment.every(chunk=>hasExactlyOneChunk(shader.fragmentShader,chunk));
  material.userData ||= {};
  if(!chunksValid){
   material.userData.mountainWetRockShaderStatus='skipped-missing-or-duplicate-chunk';
   return;
  }
  let vertexShader=shader.vertexShader;
  let fragmentShader=shader.fragmentShader;
  vertexShader=replaceChunk(vertexShader,'#include <common>','varying vec3 vMountainWetRockWorldPosition;');
  vertexShader=replaceChunk(vertexShader,'#include <begin_vertex>','vMountainWetRockWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
  fragmentShader=replaceChunk(fragmentShader,'#include <common>','varying vec3 vMountainWetRockWorldPosition;');
  fragmentShader=replaceChunk(fragmentShader,'#include <roughnessmap_fragment>',
   'float wetRockGrain=sin(vMountainWetRockWorldPosition.x*1.73+sin(vMountainWetRockWorldPosition.z*0.91)*1.7)*sin(vMountainWetRockWorldPosition.z*2.11-vMountainWetRockWorldPosition.x*0.37);\\n'+
   'float wetRockFine=sin(vMountainWetRockWorldPosition.x*8.7+vMountainWetRockWorldPosition.z*6.3);\\n'+
   'float wetRockDampness=clamp(0.72+wetRockGrain*0.12+wetRockFine*0.035,0.48,0.9);\\n'+
   'roughnessFactor=clamp(roughnessFactor-wetRockDampness*0.48+abs(wetRockFine)*0.055,0.2,1.0);');
  fragmentShader=replaceChunk(fragmentShader,'#include <color_fragment>',
   'diffuseColor.rgb*=1.0-wetRockDampness*0.19;\\n'+
   'diffuseColor.rgb*=0.975+wetRockGrain*0.025+wetRockFine*0.012;');
  shader.vertexShader=vertexShader;
  shader.fragmentShader=fragmentShader;
  material.userData.mountainWetRockShaderStatus='patched';
 };
 material.customProgramCacheKey=()=> 'mountain-wet-rock-mineral-sheen-v2-guarded';
 material.needsUpdate=true;
 return material;
}
