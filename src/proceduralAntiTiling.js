// World-space procedural variation for large asphalt/terrain surfaces.
// Uses no extra samplers and preserves the existing Three.js PBR material pipeline.
const clamp=(value,min,max)=>Math.min(max,Math.max(min,Number.isFinite(value)?value:min));

export function attachProceduralAntiTiling(material,{
 macroScale=.22,microScale=2.8,colorStrength=.045,roughnessStrength=.075
}={}){
 if(!material||typeof material!=='object'||typeof material.onBeforeCompile!=='function')
  throw new TypeError('A Three.js material with onBeforeCompile is required.');
 const uniforms={
  macroScale:{value:clamp(macroScale,.001,20)},
  microScale:{value:clamp(microScale,.001,100)},
  colorStrength:{value:clamp(colorStrength,0,.2)},
  roughnessStrength:{value:clamp(roughnessStrength,0,.25)}
 };
 const originalCompile=material.onBeforeCompile;
 const originalKey=typeof material.customProgramCacheKey==='function'?material.customProgramCacheKey.bind(material):()=> '';
 const commonGLSL=[
  'varying vec3 vMacroAntiTileWorldPosition;',
  'float macroAntiTileHash(vec3 p){',
  ' p=fract(p*0.1031);',
  ' p+=dot(p,p.yxz+33.33);',
  ' return fract((p.x+p.y)*p.z);',
  '}',
  'float macroAntiTileNoise(vec3 p){',
  ' vec3 i=floor(p);',
  ' vec3 f=fract(p);',
  ' f=f*f*(3.0-2.0*f);',
  ' float n000=macroAntiTileHash(i+vec3(0.0,0.0,0.0));',
  ' float n100=macroAntiTileHash(i+vec3(1.0,0.0,0.0));',
  ' float n010=macroAntiTileHash(i+vec3(0.0,1.0,0.0));',
  ' float n110=macroAntiTileHash(i+vec3(1.0,1.0,0.0));',
  ' float n001=macroAntiTileHash(i+vec3(0.0,0.0,1.0));',
  ' float n101=macroAntiTileHash(i+vec3(1.0,0.0,1.0));',
  ' float n011=macroAntiTileHash(i+vec3(0.0,1.0,1.0));',
  ' float n111=macroAntiTileHash(i+vec3(1.0,1.0,1.0));',
  ' float z0=mix(mix(n000,n100,f.x),mix(n010,n110,f.x),f.y);',
  ' float z1=mix(mix(n001,n101,f.x),mix(n011,n111,f.x),f.y);',
  ' return mix(z0,z1,f.z);',
  '}'
 ].join('\n');
 material.onBeforeCompile=function(shader,renderer){
  originalCompile.call(this,shader,renderer);
  const common='#include <common>';
  const worldPosition='#include <worldpos_vertex>';
  const color='#include <color_fragment>';
  const roughness='#include <roughnessmap_fragment>';
  if(!shader.vertexShader?.includes(common)||!shader.vertexShader.includes(worldPosition)||
     !shader.fragmentShader?.includes(common)||!shader.fragmentShader.includes(color)||!shader.fragmentShader.includes(roughness)){
   this.userData=this.userData||{};
   this.userData.proceduralAntiTilingApplied=false;
   return;
  }
  shader.uniforms.uMacroAntiTileScale=uniforms.macroScale;
  shader.uniforms.uMacroAntiTileMicroScale=uniforms.microScale;
  shader.uniforms.uMacroAntiTileColorStrength=uniforms.colorStrength;
  shader.uniforms.uMacroAntiTileRoughnessStrength=uniforms.roughnessStrength;
  shader.vertexShader=shader.vertexShader.replace(common,common+'\nvarying vec3 vMacroAntiTileWorldPosition;');
  shader.vertexShader=shader.vertexShader.replace(worldPosition,worldPosition+'\nvMacroAntiTileWorldPosition = worldPosition.xyz;');
  shader.fragmentShader=shader.fragmentShader.replace(common,common+'\nuniform float uMacroAntiTileScale;\nuniform float uMacroAntiTileMicroScale;\nuniform float uMacroAntiTileColorStrength;\nuniform float uMacroAntiTileRoughnessStrength;\n'+commonGLSL);
  const colorVariation=[
   color,
   '\nfloat macroAntiTileLarge = macroAntiTileNoise(vMacroAntiTileWorldPosition * uMacroAntiTileScale);',
   '\nfloat macroAntiTileFine = macroAntiTileNoise(vMacroAntiTileWorldPosition * uMacroAntiTileMicroScale);',
   '\nfloat macroAntiTileVariation = (macroAntiTileLarge - 0.5) * 2.0 * uMacroAntiTileColorStrength + (macroAntiTileFine - 0.5) * uMacroAntiTileColorStrength * 0.35;',
   '\ndiffuseColor.rgb *= 1.0 + macroAntiTileVariation;'
  ].join('');
  shader.fragmentShader=shader.fragmentShader.replace(color,colorVariation);
  const roughnessVariation=[
   roughness,
   '\nfloat macroAntiTileRoughness = (macroAntiTileNoise(vMacroAntiTileWorldPosition * uMacroAntiTileScale * 1.7) - 0.5) * 2.0;',
   '\nroughnessFactor = clamp(roughnessFactor + macroAntiTileRoughness * uMacroAntiTileRoughnessStrength, 0.035, 1.0);'
  ].join('');
  shader.fragmentShader=shader.fragmentShader.replace(roughness,roughnessVariation);
  this.userData=this.userData||{};
  this.userData.proceduralAntiTilingApplied=true;
 };
 material.customProgramCacheKey=()=>originalKey()+'|macro-drift-procedural-anti-tiling-v1';
 material.userData=material.userData||{};
 material.needsUpdate=true;
 material.userData.proceduralAntiTilingUniforms=uniforms;
 material.userData.setAntiTilingStrength=value=>{
  const strength=clamp(value,0,.2);
  uniforms.colorStrength.value=strength;
 };
 return Object.freeze({
  uniforms,
  setColorStrength(value){uniforms.colorStrength.value=clamp(value,0,.2);return uniforms.colorStrength.value;},
  getColorStrength(){return uniforms.colorStrength.value;}
 });
}
