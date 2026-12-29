import {validateVehiclePBRPackage} from './vehiclePBRPackageValidation.js';

const MAP_BINDINGS=Object.freeze({
 albedo:{slot:'map',colour:true},
 normal:{slot:'normalMap'},
 roughness:{slot:'roughnessMap'},
 ambient_occlusion:{slot:'aoMap'},
 metallic:{slot:'metalnessMap'},
 height:{slot:'bumpMap'}
});
const DATA_MAPS=Object.freeze(['normal','roughness','ambient_occlusion','metallic','height']);

/**
 * Apply an explicitly UV-verified PBR texture set to prepared MeshPhysicalMaterials.
 * The caller owns the textures; this function never disposes them.
 */
export function applyValidatedVehiclePBRTextures(root,{manifest,textures,textureInfo,vehicleId,THREE}={}){
 const validation=validateVehiclePBRPackage(manifest,textureInfo,vehicleId);
 if(!validation.valid)return {applied:false,reason:'validation-failed',validation};
 if(!root?.traverse)return {applied:false,reason:'invalid-root',validation};
 for(const [key,{slot}] of Object.entries(MAP_BINDINGS)){
  if(!textures?.[key]?.isTexture)return {applied:false,reason:'missing-texture:'+key,validation};
 }
 let meshCount=0,materialCount=0;
 root.traverse(node=>{
  if(!node.isMesh||!node.geometry)return;
  meshCount++;
  if(node.geometry.attributes?.uv&&!node.geometry.attributes.uv2){
   node.geometry.setAttribute('uv2',node.geometry.attributes.uv);
  }
  const list=Array.isArray(node.material)?node.material:[node.material];
  for(const material of list){
   if(!material)continue;
   for(const [key,{slot,colour}] of Object.entries(MAP_BINDINGS)){
    const texture=textures[key];
    material[slot]=texture;
    if(colour&&THREE?.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;
    else if(!colour&&THREE?.NoColorSpace)texture.colorSpace=THREE.NoColorSpace;
   }
   material.metalness=1;
   material.roughness=1;
   if(validation.normalConvention==='directx'&&material.normalScale?.set){
    material.normalScale.set(material.normalScale.x,-Math.abs(material.normalScale.y));
   }else if(material.normalScale?.set){
    material.normalScale.set(Math.abs(material.normalScale.x),Math.abs(material.normalScale.y));
   }
   material.bumpScale=.012;
   material.aoMapIntensity=1;
   material.needsUpdate=true;
   materialCount++;
  }
 });
 return {applied:meshCount>0&&materialCount>0,reason:meshCount&&materialCount?null:'no-textured-meshes',meshCount,materialCount,normalConvention:validation.normalConvention,validation};
}
