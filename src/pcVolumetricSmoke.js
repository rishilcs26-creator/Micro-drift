const PROFILES=Object.freeze({
 standard:Object.freeze({steps:6,density:1.05,scatter:.28,turbulence:.38}),
 high:Object.freeze({steps:8,density:1.28,scatter:.42,turbulence:.56}),
 ultra:Object.freeze({steps:12,density:1.52,scatter:.58,turbulence:.74})
});
const PATCH_VERSION='pc-volumetric-smoke-v1';
const uniformsByMaterial=new WeakMap();
export function getPCVolumetricSmokeProfile(tier='standard'){
 return PROFILES[tier]||PROFILES.standard;
}
export function createPCVolumetricSmokeShaderPatch(){
 return {
  vertexHeader:`attribute float aSmokeAge;
attribute float aSmokeSeed;
attribute float aSmokeScale;
varying float vSmokeAge;
varying float vSmokeSeed;`,
  vertexColor:`vSmokeAge = aSmokeAge;
vSmokeSeed = aSmokeSeed;`,
  vertexSize:'gl_PointSize = size * aSmokeScale;',
  fragmentHeader:`varying float vSmokeAge;
varying float vSmokeSeed;
uniform vec3 uSmokeLightDirection;
uniform float uSmokeLightIntensity;
uniform float uSmokeDensity;
uniform float uSmokeScatter;
uniform float uSmokeTurbulence;
uniform int uSmokeRaySteps;`,
  fragmentBody:`vec2 smokeCoord = gl_PointCoord * 2.0 - 1.0;
float smokeRadiusSquared = dot(smokeCoord, smokeCoord);
if (smokeRadiusSquared >= 1.0) discard;
float smokeChord = 2.0 * sqrt(max(1.0 - smokeRadiusSquared, 0.0));
float smokeSegment = smokeChord / float(uSmokeRaySteps);
float smokeOpticalDepth = 0.0;
float smokeLightIntegral = 0.0;
vec3 smokeLightDirection = normalize(uSmokeLightDirection);
for (int smokeStep = 0; smokeStep < 12; smokeStep++) {
 if (smokeStep >= uSmokeRaySteps) break;
 float smokeZ = -smokeChord * 0.5 + (float(smokeStep) + 0.5) * smokeSegment;
 vec3 smokeSamplePosition = vec3(smokeCoord, smokeZ);
 float smokeNoiseA = sin(dot(smokeSamplePosition, vec3(17.1, 31.7, 13.7)) + vSmokeSeed * 19.0);
 float smokeNoiseB = cos(dot(smokeSamplePosition, vec3(9.2, 23.4, 41.3)) - vSmokeSeed * 11.0);
 float smokeNoiseC = sin(dot(smokeSamplePosition * 2.07, vec3(5.3, 14.9, 27.1)) + vSmokeSeed * 7.0);
 float smokeFineNoise = 0.58 * smokeNoiseA + 0.29 * smokeNoiseB + 0.13 * smokeNoiseC;
 float smokeTurbulence = 1.0 + smokeFineNoise * uSmokeTurbulence;
 float smokeRadialDensity = exp(-smokeRadiusSquared * 2.15);
 float smokeVerticalDensity = 1.0 - 0.16 * abs(smokeCoord.y);
 float smokeDensity = max(0.04, smokeRadialDensity * smokeVerticalDensity * smokeTurbulence * uSmokeDensity);
 float smokePhase = 0.35 + 0.65 * pow(max(dot(normalize(vec3(smokeCoord * 0.25, 1.0)), smokeLightDirection), 0.0), 2.0);
 smokeOpticalDepth += smokeDensity * smokeSegment;
 smokeLightIntegral += smokeDensity * smokePhase * smokeSegment;
}
float smokeVolumeAlpha = 1.0 - exp(-smokeOpticalDepth * 1.6);
float smokeSoftEdge = 1.0 - smoothstep(0.52, 1.0, smokeRadiusSquared);
float smokeAgeFade = 1.0 - smoothstep(0.72, 1.0, vSmokeAge);
float smokeScatterLight = clamp(smokeLightIntegral * uSmokeScatter * uSmokeLightIntensity, 0.0, 1.2);
diffuseColor.a *= smokeVolumeAlpha * smokeSoftEdge * smokeAgeFade;
diffuseColor.rgb *= vec3(0.62, 0.67, 0.72) + vec3(0.55, 0.48, 0.38) * smokeScatterLight;`
 };
}
function setVector(target,value){
 if(!target||!value)return;
 if(target.copy)target.copy(value);
 else if(target.set)target.set(value.x,value.y,value.z);
 else Object.assign(target,{x:value.x,y:value.y,z:value.z});
}
export function configurePCVolumetricSmoke(material,profile=getPCVolumetricSmokeProfile()){
 if(!material?.isPointsMaterial)return false;
 if(!material.userData)material.userData={};
 if(!material.userData.pcVolumetricSmokePatched){
  const previousCompile=material.onBeforeCompile;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   const patch=createPCVolumetricSmokeShaderPatch();
   const replace=(source,anchor,addition)=>{
    if(!source.includes(anchor))throw new Error('Three.js Points shader chunk missing: '+anchor);
    return source.replace(anchor,anchor+'\n'+addition);
   };
   shader.vertexShader=replace(shader.vertexShader,'#include <common>',patch.vertexHeader);
   shader.vertexShader=replace(shader.vertexShader,'#include <color_vertex>',patch.vertexColor);
   if(!shader.vertexShader.includes('gl_PointSize = size;'))throw new Error('Three.js point size assignment missing');
   shader.vertexShader=shader.vertexShader.replace('gl_PointSize = size;',patch.vertexSize);
   shader.fragmentShader=replace(shader.fragmentShader,'#include <common>',patch.fragmentHeader);
   shader.fragmentShader=replace(shader.fragmentShader,'#include <color_fragment>',patch.fragmentBody);
   shader.uniforms.uSmokeLightDirection={value:{x:0,y:1,z:0}};
   shader.uniforms.uSmokeLightIntensity={value:1};
   shader.uniforms.uSmokeDensity={value:this.userData.pcVolumetricSmokeProfile.density};
   shader.uniforms.uSmokeScatter={value:this.userData.pcVolumetricSmokeProfile.scatter};
   shader.uniforms.uSmokeTurbulence={value:this.userData.pcVolumetricSmokeProfile.turbulence};
   shader.uniforms.uSmokeRaySteps={value:this.userData.pcVolumetricSmokeProfile.steps};
   uniformsByMaterial.set(this,shader.uniforms);
  };
  const previousKey=material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey=()=>String(previousKey?.()||'')+'|'+PATCH_VERSION;
  material.userData.pcVolumetricSmokePatched=true;
  material.needsUpdate=true;
 }
 material.userData.pcVolumetricSmokeProfile=profile;
 const uniforms=uniformsByMaterial.get(material);
 if(uniforms){
  uniforms.uSmokeDensity.value=profile.density;
  uniforms.uSmokeScatter.value=profile.scatter;
  uniforms.uSmokeTurbulence.value=profile.turbulence;
  uniforms.uSmokeRaySteps.value=profile.steps;
 }
 return true;
}
export function updatePCVolumetricSmoke(material,{profile=getPCVolumetricSmokeProfile(),lightDirection,lightIntensity=1}={}){
 if(!material?.userData?.pcVolumetricSmokePatched)return false;
 configurePCVolumetricSmoke(material,profile);
 const uniforms=uniformsByMaterial.get(material);
 if(!uniforms)return true;
 setVector(uniforms.uSmokeLightDirection.value,lightDirection);
 uniforms.uSmokeLightIntensity.value=Math.max(0,Math.min(1.25,Number(lightIntensity)||0));
 return true;
}
