// World-space mineral breakup and damp sheen for narrow mountain-pool rock waterlines.
function replaceRequiredShaderChunk(source, chunk, replacement, stage) {
 if (typeof source !== 'string' || !source.includes(chunk)) {
  throw new Error(`Mountain wet-rock shader is missing required ${stage} chunk: ${chunk}`);
 }
 return source.replace(chunk, replacement);
}

export function registerMountainWetRockMaterial(material){
 if(!material||typeof material!=='object')throw new TypeError('A Three.js material is required');
 material.onBeforeCompile=shader=>{
  shader.vertexShader=replaceRequiredShaderChunk(shader.vertexShader,'#include <common>','#include <common>\n varying vec3 vMountainWetRockWorldPosition;','vertex');
  shader.vertexShader=replaceRequiredShaderChunk(shader.vertexShader,'#include <begin_vertex>','#include <begin_vertex>\n vMountainWetRockWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;','vertex');
  shader.fragmentShader=replaceRequiredShaderChunk(shader.fragmentShader,'#include <common>','#include <common>\n varying vec3 vMountainWetRockWorldPosition;','fragment');
  shader.fragmentShader=replaceRequiredShaderChunk(shader.fragmentShader,'#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n float wetRockGrain=sin(vMountainWetRockWorldPosition.x*1.73+sin(vMountainWetRockWorldPosition.z*0.91)*1.7)*sin(vMountainWetRockWorldPosition.z*2.11-vMountainWetRockWorldPosition.x*0.37);\n float wetRockFine=sin(vMountainWetRockWorldPosition.x*8.7+vMountainWetRockWorldPosition.z*6.3);\n float wetRockDampness=clamp(0.72+wetRockGrain*0.12+wetRockFine*0.035,0.48,0.9);\n roughnessFactor=clamp(roughnessFactor-wetRockDampness*0.48+abs(wetRockFine)*0.055,0.2,1.0);','fragment');
  shader.fragmentShader=replaceRequiredShaderChunk(shader.fragmentShader,'#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.0-wetRockDampness*0.19;\n diffuseColor.rgb*=0.975+wetRockGrain*0.025+wetRockFine*0.012;','fragment');
 };
 material.customProgramCacheKey=()=> 'mountain-wet-rock-mineral-sheen-v2';
 material.needsUpdate=true;
 return material;
}
