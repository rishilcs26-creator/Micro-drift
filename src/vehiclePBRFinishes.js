const FINISHES=Object.freeze({
 timeAttack:Object.freeze({paint:Object.freeze({metalness:.2,roughness:.32,clearcoat:.94,clearcoatRoughness:.12,envMapIntensity:1.35}),wheel:Object.freeze({metalness:.24,roughness:.78,clearcoat:.06,clearcoatRoughness:.28})}),
 outlaw:Object.freeze({paint:Object.freeze({metalness:.22,roughness:.3,clearcoat:.92,clearcoatRoughness:.13,envMapIntensity:1.35}),wheel:Object.freeze({metalness:.26,roughness:.76,clearcoat:.06,clearcoatRoughness:.28})}),
 kei:Object.freeze({paint:Object.freeze({metalness:.18,roughness:.34,clearcoat:.9,clearcoatRoughness:.15,envMapIntensity:1.3}),wheel:Object.freeze({metalness:.22,roughness:.8,clearcoat:.05,clearcoatRoughness:.3})}),
 jdm:Object.freeze({paint:Object.freeze({metalness:.22,roughness:.3,clearcoat:.94,clearcoatRoughness:.12,envMapIntensity:1.4}),wheel:Object.freeze({metalness:.28,roughness:.75,clearcoat:.06,clearcoatRoughness:.28})})
});
const FALLBACK=FINISHES.jdm;
function materialList(node){return Array.isArray(node?.material)?node.material:[node?.material];}
function applyValues(material,values){
 if(!material)return false;
 for(const [key,value] of Object.entries(values))material[key]=value;
 material.needsUpdate=true;
 return true;
}
/**
 * Applies a restrained automotive clear-coat response to the imported body
 * and a separate, more satin response to recovered wheel assemblies.
 * It deliberately preserves all source UVs and embedded base-colour textures.
 */
export function applyReferenceVehiclePBRFinishes(model,chassis,wheelNodeNames=[],vehicleId){
 if(!model?.traverse)return {applied:false,reason:'invalid-model',bodyMaterials:0,wheelMaterials:0};
 const finish=FINISHES[vehicleId]||FALLBACK;
 let bodyMaterials=0,wheelMaterials=0,skippedWheelMaterials=0;
 model.traverse(node=>{
  if(!node.isMesh)return;
  for(const material of materialList(node)){
   if(applyValues(material,finish.paint))bodyMaterials++;
  }
 });
 for(const name of wheelNodeNames){
  const wheel=chassis?.getObjectByName?.(name);
  if(!wheel?.isMesh){skippedWheelMaterials++;continue;}
  const source=materialList(wheel);
  const copies=source.map(material=>{
   if(!material?.clone)return null;
   const copy=material.clone();
   if(applyValues(copy,finish.wheel))wheelMaterials++;
   return copy;
  });
  if(copies.some(Boolean))wheel.material=Array.isArray(wheel.material)?copies:copies[0];
  else skippedWheelMaterials++;
 }
 return {applied:bodyMaterials>0,vehicleId,bodyMaterials,wheelMaterials,skippedWheelMaterials,paint:{...finish.paint},wheel:{...finish.wheel},sourceMapsPreserved:true};
}
export function getReferenceVehiclePBRFinish(vehicleId){return FINISHES[vehicleId]||FALLBACK;}
