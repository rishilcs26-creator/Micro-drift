// World-space mineral breakup and damp sheen for narrow mountain-pool rock waterlines.
export function registerMountainWetRockMaterial(material){
 if(!material||typeof material!=='object')throw new TypeError('A Three.js material is required');
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n varying vec3 vMountainWetRockWorldPosition;');
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMountainWetRockWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n varying vec3 vMountainWetRockWorldPosition;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n float wetRockGrain=sin(vMountainWetRockWorldPosition.x*1.73+sin(vMountainWetRockWorldPosition.z*0.91)*1.7)*sin(vMountainWetRockWorldPosition.z*2.11-vMountainWetRockWorldPosition.x*0.37);\n float wetRockFine=sin(vMountainWetRockWorldPosition.x*8.7+vMountainWetRockWorldPosition.z*6.3);\n float wetRockDampness=clamp(0.72+wetRockGrain*0.12+wetRockFine*0.035,0.48,0.9);\n roughnessFactor=clamp(roughnessFactor-wetRockDampness*0.48+abs(wetRockFine)*0.055,0.2,1.0);');
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.0-wetRockDampness*0.19;\n diffuseColor.rgb*=0.975+wetRockGrain*0.025+wetRockFine*0.012;');
 };
 material.customProgramCacheKey=()=> 'mountain-wet-rock-mineral-sheen-v1';
 material.needsUpdate=true;
 return material;
}
