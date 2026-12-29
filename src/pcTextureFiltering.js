const TEXTURE_SLOTS=Object.freeze(['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap','bumpMap','displacementMap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','iridescenceMap','iridescenceThicknessMap','sheenColorMap','sheenRoughnessMap','specularIntensityMap','specularColorMap','transmissionMap','thicknessMap']);
export function getPCTextureAnisotropy(renderer,profile){
 const hardware=Number(renderer?.capabilities?.getMaxAnisotropy?.())||1;
 const requested=Number(profile?.maxAnisotropy)||1;
 return Math.max(1,Math.min(hardware,requested));
}
export function applyPCTextureFiltering(renderer,root,profile){
 if(!root?.traverse)return {textures:0,anisotropy:1};
 const anisotropy=getPCTextureAnisotropy(renderer,profile),seen=new Set();
 let textures=0;
 root.traverse(object=>{
  const materials=Array.isArray(object.material)?object.material:(object.material?[object.material]:[]);
  for(const material of materials){
   if(!material)continue;
   for(const slot of TEXTURE_SLOTS){
    const texture=material[slot];
    if(!texture||seen.has(texture))continue;
    seen.add(texture);
    if(!Number.isFinite(texture.anisotropy)||texture.anisotropy<anisotropy){
     texture.anisotropy=anisotropy;
     texture.needsUpdate=true;
    }
    textures++;
   }
  }
 });
 return {textures,anisotropy};
}
