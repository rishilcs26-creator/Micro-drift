const clamp=(value,min,max)=>Math.min(max,Math.max(min,Number.isFinite(value)?value:min));
const PROFILES=Object.freeze({
 standard:Object.freeze({density:.000045,heightFalloff:.018,fadeStart:90,maxDistance:1500,scattering:.075}),
 high:Object.freeze({density:.00007,heightFalloff:.016,fadeStart:80,maxDistance:2100,scattering:.105}),
 ultra:Object.freeze({density:.00009,heightFalloff:.014,fadeStart:70,maxDistance:2600,scattering:.13})
});

/**
 * Bounded PC-only ground-hugging aerial perspective. This supplements the
 * existing distance fog with an analytic height integral; it adds no geometry,
 * render pass or extra draw call and is deliberately not used on mobile.
 */
export function samplePCHeightFog({profile='high',rainIntensity=0,mistIntensity=0,nightBlend=0,sunHeight=0,baseHeight=0}={}){
 const tier=PROFILES[profile]||PROFILES.high;
 const rain=clamp(rainIntensity,0,1),mist=clamp(mistIntensity,0,1),night=clamp(nightBlend,0,1),sun=clamp((Number.isFinite(sunHeight)?sunHeight:0)+1,0,2)*.5;
 const weatherScale=1+rain*.55+mist*1.4;
 return Object.freeze({
  density:clamp(tier.density*weatherScale*(1+night*.12),.00001,.00024),
  heightFalloff:clamp(tier.heightFalloff*(1+mist*.18),.006,.035),
  baseHeight:Number.isFinite(baseHeight)?baseHeight:0,
  fadeStart:tier.fadeStart,
  maxDistance:tier.maxDistance,
  scattering:clamp(tier.scattering*(.55+sun*.45)+mist*.12+rain*.035,0,.34)
 });
}

const setVector=(target,value)=>{
 if(!target||!value)return;
 const x=Number(value.x),y=Number(value.y),z=Number(value.z),safe={x:Number.isFinite(x)?x:0,y:Number.isFinite(y)?y:0,z:Number.isFinite(z)?z:0};
 if(typeof target.set==='function')target.set(safe.x,safe.y,safe.z);
 else Object.assign(target,safe);
};
const setColor=(target,value)=>{
 if(!target||value===undefined||value===null)return;
 if(Number.isFinite(value)&&typeof target.setHex==='function')target.setHex(value);
 else if(value.isColor&&typeof target.copy==='function')target.copy(value);
 else if(typeof target.setRGB==='function')target.setRGB(Number(value.r)||0,Number(value.g)||0,Number(value.b)||0);
};
const HEIGHT_FOG_VERTEX=String.raw`
vec4 macroPCHeightFogPosition = vec4(transformed, 1.0);
#ifdef USE_BATCHING
 macroPCHeightFogPosition = batchingMatrix * macroPCHeightFogPosition;
#endif
#ifdef USE_INSTANCING
 macroPCHeightFogPosition = instanceMatrix * macroPCHeightFogPosition;
#endif
vMacroPCHeightFogWorldPosition = (modelMatrix * macroPCHeightFogPosition).xyz;
`;
const HEIGHT_FOG_FRAGMENT=String.raw`
{
 float macroPCFogDistance = length(vMacroPCHeightFogWorldPosition - uMacroPCHeightFogCameraPosition);
 if (macroPCFogDistance > 0.001 && macroPCFogDistance < uMacroPCHeightFogMaxDistance) {
  float macroPCFogFalloff = max(uMacroPCHeightFogFalloff, 0.00001);
  float macroPCFogHeightDelta = vMacroPCHeightFogWorldPosition.y - uMacroPCHeightFogCameraPosition.y;
  float macroPCFogCameraDensity = exp(clamp(-macroPCFogFalloff * (uMacroPCHeightFogCameraPosition.y - uMacroPCHeightFogBaseHeight), -12.0, 12.0));
  float macroPCFogFragmentDensity = exp(clamp(-macroPCFogFalloff * (vMacroPCHeightFogWorldPosition.y - uMacroPCHeightFogBaseHeight), -12.0, 12.0));
  float macroPCFogAverageDensity = macroPCFogCameraDensity;
  if (abs(macroPCFogHeightDelta) > 0.01) {
   macroPCFogAverageDensity = (macroPCFogCameraDensity - macroPCFogFragmentDensity) / (macroPCFogFalloff * macroPCFogHeightDelta);
  }
  float macroPCFogOpticalDepth = max(0.0, uMacroPCHeightFogDensity * min(macroPCFogDistance, uMacroPCHeightFogMaxDistance) * max(0.0, macroPCFogAverageDensity));
  float macroPCFogAmount = (1.0 - exp(-macroPCFogOpticalDepth)) * smoothstep(uMacroPCHeightFogFadeStart, uMacroPCHeightFogMaxDistance, macroPCFogDistance);
  vec3 macroPCFogViewRay = normalize(vMacroPCHeightFogWorldPosition - uMacroPCHeightFogCameraPosition);
  float macroPCFogSunLobe = pow(max(dot(macroPCFogViewRay, normalize(uMacroPCHeightFogSunDirection)), 0.0), 12.0);
  vec3 macroPCFogScatteringColor = uMacroPCHeightFogColor + uMacroPCHeightFogSunColor * macroPCFogSunLobe * uMacroPCHeightFogScattering;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, macroPCFogScatteringColor, clamp(macroPCFogAmount, 0.0, 0.55));
 }
}
`;

export function createPCHeightFogState({THREE,camera}={}){
 if(!THREE?.Vector3||!THREE?.Color||!camera?.position)throw new TypeError('Three.js and a camera are required for PC height fog');
 const uniforms={
  uMacroPCHeightFogCameraPosition:{value:new THREE.Vector3()},
  uMacroPCHeightFogSunDirection:{value:new THREE.Vector3(0,1,0)},
  uMacroPCHeightFogColor:{value:new THREE.Color(0x74828a)},
  uMacroPCHeightFogSunColor:{value:new THREE.Color(0xffd6a1)},
  uMacroPCHeightFogDensity:{value:.00007},
  uMacroPCHeightFogFalloff:{value:.016},
  uMacroPCHeightFogBaseHeight:{value:0},
  uMacroPCHeightFogFadeStart:{value:80},
  uMacroPCHeightFogMaxDistance:{value:2100},
  uMacroPCHeightFogScattering:{value:.105}
 };
 const patched=new Map();
 let disposed=false;
 function setupMaterial(material){
  if(disposed||!material||patched.has(material)||!(material.isMeshStandardMaterial||material.isMeshPhysicalMaterial))return false;
  const previousCompile=material.onBeforeCompile,previousKey=material.customProgramCacheKey;
  material.onBeforeCompile=function(shader,renderer){
   previousCompile?.call(this,shader,renderer);
   const common='#include <common>',project='#include <project_vertex>',fog='#include <fog_fragment>';
   if(!shader.vertexShader.includes(common)||!shader.vertexShader.includes(project)||!shader.fragmentShader.includes(common)||!shader.fragmentShader.includes(fog))return;
   shader.uniforms.uMacroPCHeightFogCameraPosition=uniforms.uMacroPCHeightFogCameraPosition;
   shader.uniforms.uMacroPCHeightFogSunDirection=uniforms.uMacroPCHeightFogSunDirection;
   shader.uniforms.uMacroPCHeightFogColor=uniforms.uMacroPCHeightFogColor;
   shader.uniforms.uMacroPCHeightFogSunColor=uniforms.uMacroPCHeightFogSunColor;
   shader.uniforms.uMacroPCHeightFogDensity=uniforms.uMacroPCHeightFogDensity;
   shader.uniforms.uMacroPCHeightFogFalloff=uniforms.uMacroPCHeightFogFalloff;
   shader.uniforms.uMacroPCHeightFogBaseHeight=uniforms.uMacroPCHeightFogBaseHeight;
   shader.uniforms.uMacroPCHeightFogFadeStart=uniforms.uMacroPCHeightFogFadeStart;
   shader.uniforms.uMacroPCHeightFogMaxDistance=uniforms.uMacroPCHeightFogMaxDistance;
   shader.uniforms.uMacroPCHeightFogScattering=uniforms.uMacroPCHeightFogScattering;
   shader.vertexShader=shader.vertexShader
    .replace(common,common+'\nvarying vec3 vMacroPCHeightFogWorldPosition;')
    .replace(project,project+'\n'+HEIGHT_FOG_VERTEX);
   shader.fragmentShader=shader.fragmentShader
    .replace(common,common+'\nvarying vec3 vMacroPCHeightFogWorldPosition;\nuniform vec3 uMacroPCHeightFogCameraPosition;\nuniform vec3 uMacroPCHeightFogSunDirection;\nuniform vec3 uMacroPCHeightFogColor;\nuniform vec3 uMacroPCHeightFogSunColor;\nuniform float uMacroPCHeightFogDensity;\nuniform float uMacroPCHeightFogFalloff;\nuniform float uMacroPCHeightFogBaseHeight;\nuniform float uMacroPCHeightFogFadeStart;\nuniform float uMacroPCHeightFogMaxDistance;\nuniform float uMacroPCHeightFogScattering;')
    .replace(fog,fog+'\n'+HEIGHT_FOG_FRAGMENT);
  };
  material.customProgramCacheKey=function(){return String(previousKey?.call(this)||'')+'|macro-pc-height-fog-v1';};
  material.needsUpdate=true;
  material.userData.pcHeightFogPatched=true;
  patched.set(material,{onBeforeCompile:previousCompile,customProgramCacheKey:previousKey});
  return true;
 }
 function setupObject(object){
  if(!object?.traverse)return 0;
  let count=0;
  object.traverse(child=>{
   const materials=Array.isArray(child.material)?child.material:(child.material?[child.material]:[]);
   for(const material of materials)if(setupMaterial(material))count++;
  });
  return count;
 }
 function update({cameraPosition=camera.position,sunDirection,sunPosition,sunTarget,fogColor=0x74828a,sunColor=0xffd6a1,density=.00007,heightFalloff=.016,baseHeight=0,fadeStart=80,maxDistance=2100,scattering=.105}={}){
  if(disposed)return false;
  setVector(uniforms.uMacroPCHeightFogCameraPosition.value,cameraPosition);
  const direction=uniforms.uMacroPCHeightFogSunDirection.value;
  if(sunPosition&&sunTarget)direction.set(sunPosition.x-sunTarget.x,sunPosition.y-sunTarget.y,sunPosition.z-sunTarget.z);
  else if(sunDirection)setVector(direction,sunDirection);
  if(direction.lengthSq()<1e-8)direction.set(0,1,0);
  direction.normalize();
  setColor(uniforms.uMacroPCHeightFogColor.value,fogColor);
  setColor(uniforms.uMacroPCHeightFogSunColor.value,sunColor);
  uniforms.uMacroPCHeightFogDensity.value=clamp(density,.00001,.00024);
  uniforms.uMacroPCHeightFogFalloff.value=clamp(heightFalloff,.006,.035);
  uniforms.uMacroPCHeightFogBaseHeight.value=Number.isFinite(baseHeight)?baseHeight:0;
  uniforms.uMacroPCHeightFogFadeStart.value=clamp(fadeStart,20,500);
  uniforms.uMacroPCHeightFogMaxDistance.value=clamp(maxDistance,300,4200);
  uniforms.uMacroPCHeightFogScattering.value=clamp(scattering,0,.34);
  return true;
 }
 function dispose(){
  if(disposed)return false;
  disposed=true;
  for(const [material,previous] of patched){
   material.onBeforeCompile=previous.onBeforeCompile;
   material.customProgramCacheKey=previous.customProgramCacheKey;
   material.needsUpdate=true;
   delete material.userData.pcHeightFogPatched;
  }
  patched.clear();
  return true;
 }
 return {uniforms,setupMaterial,setupObject,update,dispose,get materialCount(){return patched.size;}};
}
