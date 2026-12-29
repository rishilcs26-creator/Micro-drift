const TEXTURE_SLOTS=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap','bumpMap','displacementMap','clearcoatMap','clearcoatRoughnessMap','iridescenceMap','sheenColorMap','specularColorMap','transmissionMap','thicknessMap'];
const WHEEL_NAME=/(wheel|tire|tyre|rim)/i;
export function inspectVehicleAsset(root,{THREE}={}){
 if(!root||typeof root.traverse!=='function')throw new TypeError('A traversable GLTF scene is required');
 root.updateMatrixWorld?.(true);
 let meshes=0,triangles=0,materials=0,uvMissing=0;
 const textureSet=new Set(),wheelNodes=[];
 let maxTextureDimension=0;
 root.traverse(node=>{
  if(!node.isMesh||!node.geometry)return;
  meshes++;
  const geometry=node.geometry,index=geometry.index;
  const position=geometry.attributes?.position;
  const vertices=position?.count||0;
  triangles+=index?Math.floor(index.count/3):Math.floor(vertices/3);
  if(!geometry.attributes?.uv)uvMissing++;
  if(WHEEL_NAME.test(node.name||''))wheelNodes.push(node.name);
  const list=Array.isArray(node.material)?node.material:[node.material];
  for(const material of list){
   if(!material)continue;
   materials++;
   for(const slot of TEXTURE_SLOTS){
    const texture=material[slot];
    if(!texture?.isTexture)continue;
    textureSet.add(texture);
    const image=texture.image||texture.source?.data;
    maxTextureDimension=Math.max(maxTextureDimension,Number(image?.width)||0,Number(image?.height)||0);
   }
  }
 });
 let dimensions=null;
 if(THREE?.Box3&&THREE?.Vector3){
  const box=new THREE.Box3().setFromObject(root),size=new THREE.Vector3();
  box.getSize(size);
  if(Number.isFinite(size.x+size.y+size.z))dimensions={width:size.x,height:size.y,length:size.z};
 }
 const warnings=[];
 if(meshes===0)warnings.push('No renderable meshes found');
 if(wheelNodes.length===0)warnings.push('No wheel or tyre nodes detected by name; verify wheel visibility and rig mapping');
 if(triangles<10000)warnings.push('Low triangle count for a high-detail hero vehicle; inspect source geometry');
 if(triangles>2000000)warnings.push('Very high triangle count; consider LODs or mesh optimization for PC scalability');
 if(uvMissing>0&&textureSet.size>0)warnings.push('Some meshes lack UV coordinates despite textured materials');
 if(!dimensions)warnings.push('World-space dimensions unavailable without Three.js bounds support');
 return {meshCount:meshes,triangleCount:triangles,materialCount:materials,textureCount:textureSet.size,maxTextureDimension,wheelNodeNames:wheelNodes,dimensions,warnings,quality:'inspected'};
}
