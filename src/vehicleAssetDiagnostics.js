const TEXTURE_SLOTS=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap','bumpMap','displacementMap','clearcoatMap','clearcoatRoughnessMap','iridescenceMap','sheenColorMap','specularColorMap','transmissionMap','thicknessMap'];
const WHEEL_NAME=/(wheel|tire|tyre|rim)/i;
export function inspectVehicleAsset(root,{THREE}={}){
 if(!root||typeof root.traverse!=='function')throw new TypeError('A traversable GLTF scene is required');
 root.updateMatrixWorld?.(true);
 let meshCount=0,triangleCount=0,uvMissingMeshCount=0,materialCount=0;
 const textureSet=new Set(),textureSlots=new Set(),wheelNodeNames=[];
 let maxTextureDimension=0;
 root.traverse(node=>{
  if(!node.isMesh||!node.geometry)return;
  meshCount++;
  const geometry=node.geometry,index=geometry.index,position=geometry.attributes?.position;
  triangleCount+=index?Math.floor(index.count/3):Math.floor((position?.count||0)/3);
  if(!geometry.attributes?.uv)uvMissingMeshCount++;
  if(WHEEL_NAME.test(node.name||''))wheelNodeNames.push(node.name);
  for(const material of (Array.isArray(node.material)?node.material:[node.material])){
   if(!material)continue;
   materialCount++;
   for(const slot of TEXTURE_SLOTS){
    const texture=material[slot];
    if(!texture?.isTexture)continue;
    textureSet.add(texture);textureSlots.add(slot);
    const image=texture.image||texture.source?.data;
    maxTextureDimension=Math.max(maxTextureDimension,Number(image?.width)||0,Number(image?.height)||0);
   }
  }
 });
 let dimensions=null;
 if(THREE?.Box3&&THREE?.Vector3){
  const box=new THREE.Box3().setFromObject(root),size=new THREE.Vector3();box.getSize(size);
  if(Number.isFinite(size.x+size.y+size.z))dimensions={width:size.x,height:size.y,length:size.z};
 }
 const warnings=[];
 if(meshCount===0)warnings.push('No renderable meshes found');
 if(wheelNodeNames.length===0)warnings.push('Wheel geometry is not independently addressable by node name; wheel animation and replacement need asset segmentation');
 if(meshCount===1)warnings.push('Single combined mesh limits per-part materials, damage states and wheel animation');
 if(triangleCount>1000000)warnings.push('Hero mesh exceeds one million triangles; build distance-based LODs before broad traffic use');
 if(uvMissingMeshCount>0&&textureSet.size>0)warnings.push('Some meshes lack UV coordinates despite textured materials');
 if(textureSlots.has('map')&&!['normalMap','roughnessMap','metalnessMap'].some(slot=>textureSlots.has(slot)))warnings.push('Only base-colour texture channels detected; author dedicated normal, roughness and metalness maps for full PBR response');
 if(!dimensions)warnings.push('World-space dimensions unavailable without Three.js bounds support');
 return {meshCount,triangleCount,materialCount,textureCount:textureSet.size,textureSlots:[...textureSlots],maxTextureDimension,wheelNodeNames,dimensions,warnings,quality:'inspected'};
}
