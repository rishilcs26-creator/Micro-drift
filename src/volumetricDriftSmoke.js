const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function normalizeVolumetricSmokeOptions({density=.82,scattering=.34}={}){
 return Object.freeze({density:clamp(Number.isFinite(density)?density:.82,.2,1.4),scattering:clamp(Number.isFinite(scattering)?scattering:.34,0,.8)});
}
export function applyVolumetricSmokeMaterial(material,options={}){
 if(!material)throw new TypeError('A smoke points material is required');
 const profile=normalizeVolumetricSmokeOptions(options),previous=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
  previous?.(shader);
  shader.uniforms.uMacroSmokeTime={value:0};
  shader.uniforms.uMacroSmokeDensity={value:profile.density};
  shader.uniforms.uMacroSmokeScattering={value:profile.scattering};
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\\nuniform float uMacroSmokeTime;\\nuniform float uMacroSmokeDensity;\\nuniform float uMacroSmokeScattering;');
  const anchor='#include <map_particle_fragment>';
  const volume=`float macroSmokeRadius=length(gl_PointCoord-vec2(0.5))*2.0;
  float macroSmokeCore=exp(-macroSmokeRadius*macroSmokeRadius*3.1);
  float macroSmokeRim=exp(-macroSmokeRadius*macroSmokeRadius*1.15);
  vec2 macroSmokeUv=gl_PointCoord*5.0+vec2(uMacroSmokeTime*0.013,-uMacroSmokeTime*0.009);
  float macroSmokeNoise=0.5+0.25*sin(macroSmokeUv.x*2.7+sin(macroSmokeUv.y*1.9))+0.15*sin(macroSmokeUv.y*4.1+macroSmokeUv.x);
  float macroSmokeEdge=1.0-smoothstep(0.72,1.0,macroSmokeRadius);
  float macroSmokeDensity=clamp((macroSmokeCore*0.72+macroSmokeRim*0.28)*macroSmokeNoise*uMacroSmokeDensity,0.0,1.0);
  float macroSmokeLight=0.78+macroSmokeCore*uMacroSmokeScattering*0.72;
  diffuseColor.rgb*=macroSmokeLight*(0.88+macroSmokeNoise*0.12);
  diffuseColor.a*=macroSmokeDensity*macroSmokeEdge;`;
  shader.fragmentShader=shader.fragmentShader.replace(anchor,anchor+'\\n'+volume);
  material.userData.volumetricSmokeShader=shader;
 };
 material.customProgramCacheKey=()=>`macro-volumetric-drift-smoke-${profile.density}-${profile.scattering}`;
 material.userData.volumetricSmokeProfile=profile;
 return profile;
}
export function updateVolumetricSmokeTime(material,dt){
 const shader=material?.userData?.volumetricSmokeShader;
 if(shader?.uniforms?.uMacroSmokeTime)shader.uniforms.uMacroSmokeTime.value+=clamp(Number.isFinite(dt)?dt:0,0,.1);
}
