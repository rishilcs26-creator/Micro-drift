// Small WebGL-only extension for MeshStandardMaterial / MeshPhysicalMaterial.
// Keeps Three.js PBR lighting, shadows, maps and environment response intact.
// Uniform values are stable objects: update them without recompiling the shader.
const clamp01=value=>Math.min(1,Math.max(0,Number.isFinite(value)?value:0));

export function attachWetSurfaceEffect(material,{
 wetness=0,wetRoughness=.16,darkening=.22
}={}){
 if(!material||typeof material!=='object'||typeof material.onBeforeCompile!=='function')
  throw new TypeError('A Three.js material with onBeforeCompile is required.');
 const uniforms={
  wetness:{value:clamp01(wetness)},
  wetRoughness:{value:Math.min(1,Math.max(.035,Number.isFinite(wetRoughness)?wetRoughness:.16))},
  darkening:{value:clamp01(darkening)}
 };
 const originalCompile=material.onBeforeCompile;
 const originalKey=typeof material.customProgramCacheKey==='function'?material.customProgramCacheKey.bind(material):()=> '';
 const key='macro-drift-wet-surface-v1';
 material.onBeforeCompile=function(shader,renderer){
  originalCompile.call(this,shader,renderer);
  const roughnessMarker='#include <roughnessmap_fragment>';
  const colorMarker='#include <color_fragment>';
  if(!shader.fragmentShader.includes(roughnessMarker)||!shader.fragmentShader.includes(colorMarker)){
   this.userData=this.userData||{};
   this.userData.wetSurfacePatchApplied=false;
   return;
  }
  shader.uniforms.uMacroWetness=uniforms.wetness;
  shader.uniforms.uMacroWetRoughness=uniforms.wetRoughness;
  shader.uniforms.uMacroWetDarkening=uniforms.darkening;
  shader.fragmentShader=shader.fragmentShader.replace(
   '#include <common>',
   '#include <common>\nuniform float uMacroWetness;\nuniform float uMacroWetRoughness;\nuniform float uMacroWetDarkening;'
  );
  shader.fragmentShader=shader.fragmentShader.replace(
   roughnessMarker,
   roughnessMarker+'\nroughnessFactor = mix(roughnessFactor, uMacroWetRoughness, uMacroWetness);'
  );
  shader.fragmentShader=shader.fragmentShader.replace(
   colorMarker,
   colorMarker+'\ndiffuseColor.rgb *= 1.0 - (uMacroWetWetnessPlaceholder);'.replace('1.0 - (uMacroWetWetnessPlaceholder)','1.0 - (uMacroWetness * uMacroWetDarkening);')
  );
  this.userData=this.userData||{};
  this.userData.wetSurfacePatchApplied=true;
 };
 material.customProgramCacheKey=()=>originalKey()+'|'+key;
 material.userData=material.userData||{};
 material.userData.wetSurfaceUniforms=uniforms;
 material.userData.setWetness=value=>{uniforms.wetness.value=clamp01(value);};
 return Object.freeze({
  uniforms,
  setWetness(value){uniforms.wetness.value=clamp01(value);return uniforms.wetness.value;},
  getWetness(){return uniforms.wetness.value;}
 });
}
