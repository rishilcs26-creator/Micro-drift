const FINISHES=Object.freeze({
 timeAttack:Object.freeze({clearcoat:.29,clearcoatRoughness:.2,envMapIntensity:1.12}),
 outlaw:Object.freeze({clearcoat:.27,clearcoatRoughness:.22,envMapIntensity:1.08}),
 kei:Object.freeze({clearcoat:.26,clearcoatRoughness:.24,envMapIntensity:1.04}),
 jdm:Object.freeze({clearcoat:.31,clearcoatRoughness:.18,envMapIntensity:1.14})
});
const FALLBACK=FINISHES.jdm;
const RESPONSE_VERSION='macro-drift-asset-native-surface-v1';
const uniformsByMaterial=new WeakMap();
const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,Number.isFinite(v)?v:min));
function materialList(node){return Array.isArray(node?.material)?node.material:(node?.material?[node.material]:[]);}
function localYBounds(geometry){
 const position=geometry?.attributes?.position;
 if(!position?.count)return {minY:0,height:1};
 let minY=Infinity,maxY=-Infinity;
 for(let i=0;i<position.count;i++){const y=position.getY?.(i)??position.array?.[i*position.itemSize+1];if(Number.isFinite(y)){minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}
 return Number.isFinite(minY)&&Number.isFinite(maxY)&&maxY-minY>1e-5?{minY,height:maxY-minY}:{minY:0,height:1};
}
function installSurfaceResponse(material,bounds){
 if(!material||material.userData?.macroDriftSurfaceResponse)return false;
 const previousCompile=material.onBeforeCompile;
 const previousKey=material.customProgramCacheKey;
 const uniforms={wetness:{value:0},dust:{value:0},minY:{value:bounds.minY},height:{value:bounds.height}};
 const compile=function(shader,...args){
  previousCompile?.call(this,shader,...args);
  shader.uniforms.uMacroVehicleWetness=uniforms.wetness;
  shader.uniforms.uMacroVehicleDust=uniforms.dust;
  shader.uniforms.uMacroVehicleMinY=uniforms.minY;
  shader.uniforms.uMacroVehicleHeight=uniforms.height;
  shader.vertexShader=shader.vertexShader
   .replace('#include <common>','#include <common>\nvarying vec3 vMacroVehicleLocalPosition;\nvarying vec3 vMacroVehicleLocalNormal;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvMacroVehicleLocalPosition=transformed;\nvMacroVehicleLocalNormal=normalize(objectNormal);');
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <common>',`#include <common>
uniform float uMacroVehicleWetness;
uniform float uMacroVehicleDust;
uniform float uMacroVehicleMinY;
uniform float uMacroVehicleHeight;
varying vec3 vMacroVehicleLocalPosition;
varying vec3 vMacroVehicleLocalNormal;
float macroVehicleLowerMask(){float y01=clamp((vMacroVehicleLocalPosition.y-uMacroVehicleMinY)/max(uMacroVehicleHeight,0.0001),0.0,1.0);return 1.0-smoothstep(0.06,0.32,y01);}
float macroVehicleDustMask(){
 float lower=macroVehicleLowerMask();
 float upward=smoothstep(0.18,0.82,normalize(vMacroVehicleLocalNormal).y);
 return clamp(uMacroVehicleDust*(0.16+lower*0.48+upward*0.12),0.0,0.58);
}`)
   .replace('#include <map_fragment>','#include <map_fragment>\nfloat macroVehicleDust=macroVehicleDustMask();\ndiffuseColor.rgb*=1.0-macroVehicleDust*0.075;')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat macroVehicleWet=clamp(uMacroVehicleWetness*(0.18+macroVehicleLowerMask()*0.12)*(1.0-macroVehicleDustMask()*0.7),0.0,0.82);\nroughnessFactor=clamp(roughnessFactor+macroVehicleDustMask()*0.12-macroVehicleWet*0.42,0.10,0.99);');
 };
 material.onBeforeCompile=compile;
 material.customProgramCacheKey=function(){return String(previousKey?.call(this)||'')+'|'+RESPONSE_VERSION;};
 material.userData=material.userData||{};
 material.userData.macroDriftSurfaceResponse=true;
 uniformsByMaterial.set(material,uniforms);
 material.needsUpdate=true;
 return true;
}
/**
 * The supplied cars are single-mesh, single-material textured scans. A global
 * high-metalness / glossy paint preset would incorrectly turn tyres, glass and
 * trim into metallic paint. Keep their embedded atlas and metalness untouched;
 * add only a restrained physical clear layer and a weather/dirt response.
 */
export function prepareReferenceVehicleMaterials(root,{THREE,vehicleId}={}){
 if(!root?.traverse)return {applied:false,reason:'invalid-model',meshCount:0,materialCount:0,convertedCount:0,sourceMapsPreserved:true};
 if(!THREE?.MeshPhysicalMaterial)return {applied:false,reason:'physical-material-unavailable',meshCount:0,materialCount:0,convertedCount:0,patchedCount:0,sourceMapsPreserved:true};
 const finish=FINISHES[vehicleId]||FALLBACK;
 let meshCount=0,materialCount=0,convertedCount=0,patchedCount=0;
 root.traverse(node=>{
  if(!node.isMesh)return;
  meshCount++;
  const source=materialList(node);
  const prepared=source.map(original=>{
   if(!original)return original;
   let material;
   if(THREE?.MeshPhysicalMaterial){
    if(original.isMeshPhysicalMaterial)material=original.clone?.()||new THREE.MeshPhysicalMaterial().copy(original);
    else{material=new THREE.MeshPhysicalMaterial();material.copy(original);convertedCount++;}
   // Material.copy() intentionally does not copy executable shader hooks. Preserve
   // any GLTF/runtime hook explicitly before layering our response shader over it.
   material.onBeforeCompile=original.onBeforeCompile;
   material.customProgramCacheKey=original.customProgramCacheKey;
   }else material=original.clone?.()||original;
   // Do not invent metalness or flatten the scan's original roughness. The
   // source atlas contains paint, glass, rubber and trim in one material.
   material.metalness=Number.isFinite(original.metalness)?original.metalness:0;
   material.roughness=Number.isFinite(original.roughness)?original.roughness:.86;
   material.clearcoat=Math.max(Number(material.clearcoat)||0,finish.clearcoat);
   material.clearcoatRoughness=Number.isFinite(original.clearcoatRoughness)&&original.clearcoatRoughness>0?clamp(original.clearcoatRoughness,.12,.4):finish.clearcoatRoughness;
   material.envMapIntensity=Math.max(Number(material.envMapIntensity)||0,finish.envMapIntensity);
   material.userData={...(material.userData||{}),macroDriftVehicleFinish:vehicleId||'jdm',macroDriftSourceMaterial:original.name||'unnamed-atlas'};
   delete material.userData.macroDriftSurfaceResponse;
   if(installSurfaceResponse(material,localYBounds(node.geometry)))patchedCount++;
   material.needsUpdate=true;
   materialCount++;
   return material;
  });
  if(source.length)node.material=Array.isArray(node.material)?prepared:prepared[0];
 });
 return {applied:materialCount>0,vehicleId,meshCount,materialCount,convertedCount,patchedCount,finish:{...finish},sourceMapsPreserved:true,metalnessPreserved:true};
}
export function updateReferenceVehicleSurfaceResponse(root,{wetness=0,dust=0}={}){
 if(!root?.traverse)return 0;
 const wet=clamp(wetness),grit=clamp(dust);
 let count=0;
 root.traverse(node=>{
  for(const material of materialList(node)){
   const uniforms=uniformsByMaterial.get(material);
   if(!uniforms)continue;
   uniforms.wetness.value=wet;uniforms.dust.value=grit;count++;
  }
 });
 return count;
}
export function sampleReferenceVehicleDustFactor(surface,wetness=0){
 const name=String(surface?.type??surface?.id??surface??'').toLowerCase();
 let base=.1;
 if(/sand|desert/.test(name))base=.78;
 else if(/gravel|rock|loose/.test(name))base=.58;
 else if(/dirt|soil|earth|off.?road/.test(name))base=.68;
 else if(/mud|wetland/.test(name))base=.34;
 else if(/asphalt|tarmac|road|concrete/.test(name))base=.045;
 return clamp(base*(1-clamp(wetness)*.9),0,.85);
}
export function getReferenceVehiclePBRFinish(vehicleId){return FINISHES[vehicleId]||FALLBACK;}
/** Backwards-compatible entry point for older callers. */
export function applyReferenceVehiclePBRFinishes(model,chassis,wheelNodeNames=[],vehicleId,options={}){
 const result=prepareReferenceVehicleMaterials(model,{THREE:options.THREE,vehicleId});
 return {...result,wheelMaterials:0,skippedWheelMaterials:Array.isArray(wheelNodeNames)?wheelNodeNames.length:0,sourceMapsPreserved:true};
}
