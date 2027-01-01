// Complementary screen-space dithering for continuous vegetation LOD swaps.
// Detailed and proxy meshes share one material but receive per-object uniforms
// immediately before each draw, avoiding material clones and extra draw-call groups.
export function getOpenWorldVegetationLodFade(distance,{startDistance,endDistance}={}){
 if(!Number.isFinite(distance)||distance<0)throw new RangeError('LOD distance must be finite and non-negative');
 if(!Number.isFinite(startDistance)||startDistance<0||!Number.isFinite(endDistance)||endDistance<=startDistance)throw new RangeError('LOD fade distances must be finite, non-negative and increasing');
 const t=Math.max(0,Math.min(1,(distance-startDistance)/(endDistance-startDistance)));
 return t*t*(3-2*t);
}

export function installOpenWorldVegetationLodFade(material){
 if(!material||typeof material!=='object')throw new TypeError('A vegetation material is required');
 material.userData??={};
 if(material.userData.macroDriftVegetationLodFadeInstalled)return false;
 const previousCompile=material.onBeforeCompile;
 material.onBeforeCompile=function(shader,renderer){
  if(typeof previousCompile==='function')previousCompile.call(this,shader,renderer);
  if(!shader||typeof shader.fragmentShader!=='string'||!shader.fragmentShader.includes('#include <common>')||!shader.fragmentShader.includes('#include <dithering_fragment>'))throw new Error('Vegetation LOD shader is missing a required fragment insertion point');
  shader.uniforms??={};
  shader.uniforms.macroDriftVegetationLodFade={value:0};
  shader.uniforms.macroDriftVegetationLodRole={value:0};
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\\nuniform float macroDriftVegetationLodFade;\\nuniform float macroDriftVegetationLodRole;');
  const dither='\\nfloat macroDriftLodNoise = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);\\nif (macroDriftVegetationLodRole < 0.5) { if (macroDriftLodNoise < macroDriftVegetationLodFade) discard; } else { if (macroDriftLodNoise >= macroDriftVegetationLodFade) discard; }\\n';
  shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>',dither+'\\n#include <dithering_fragment>');
  this.userData.macroDriftVegetationLodShader=shader;
 };
 const previousCacheKey=material.customProgramCacheKey;
 material.customProgramCacheKey=function(){
  const previous=typeof previousCacheKey==='function'?previousCacheKey.call(this):'';
  return String(previous)+'|macro-drift-complementary-vegetation-lod-dither-v1';
 };
 material.userData.macroDriftVegetationLodFadeInstalled=true;
 material.needsUpdate=true;
 return true;
}

export function bindOpenWorldVegetationLodFade(mesh,{role='detail',fade=0}={}){
 if(!mesh||typeof mesh!=='object')throw new TypeError('A vegetation mesh is required');
 if(role!=='detail'&&role!=='proxy')throw new RangeError('Vegetation LOD role must be detail or proxy');
 if(!Number.isFinite(fade)||fade<0||fade>1)throw new RangeError('Vegetation LOD fade must be between zero and one');
 mesh.userData??={};
 mesh.userData.macroDriftVegetationLodRole=role==='proxy'?1:0;
 mesh.userData.macroDriftVegetationLodFade=fade;
 if(mesh.userData.macroDriftVegetationLodFadeBound)return false;
 const previous=mesh.onBeforeRender;
 mesh.onBeforeRender=function(renderer,scene,camera,geometry,material,group){
  if(typeof previous==='function')previous.call(this,renderer,scene,camera,geometry,material,group);
  const shader=material?.userData?.macroDriftVegetationLodShader;
  if(shader?.uniforms){
   shader.uniforms.macroDriftVegetationLodFade.value=this.userData.macroDriftVegetationLodFade??0;
   shader.uniforms.macroDriftVegetationLodRole.value=this.userData.macroDriftVegetationLodRole??0;
  }
 };
 mesh.userData.macroDriftVegetationLodFadeBound=true;
 return true;
}
