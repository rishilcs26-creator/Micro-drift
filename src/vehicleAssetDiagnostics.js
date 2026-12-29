const TEXTURE_SLOTS=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap','bumpMap','displacementMap','clearcoatMap','clearcoatRoughnessMap','iridescenceMap','sheenColorMap','specularColorMap','transmissionMap','thicknessMap'];
const WHEEL_NAME=/(wheel|tire|tyre|rim)/i;

// Measure imported mesh vertices directly in world space. This avoids Box3's
// internal Vector3 copy path, which can throw on malformed/incomplete GLB bounds
// in some Safari runtimes before the vehicle can be mounted.
export function measureReferenceVehicleBounds(root){
 if(!root||typeof root.traverse!=='function')return null;
 root.updateMatrixWorld?.(true);
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 let vertexCount=0;
 root.traverse(node=>{
  if(!node.isMesh||!node.geometry)return;
  const position=node.geometry.getAttribute?.('position');
  if(!position)return;
  const e=node.matrixWorld?.elements;
  if(!e||e.length<16)return;
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
   const wx=e[0]*x+e[4]*y+e[8]*z+e[12];
   const wy=e[1]*x+e[5]*y+e[9]*z+e[13];
   const wz=e[2]*x+e[6]*y+e[10]*z+e[14];
   if(!Number.isFinite(wx+wy+wz))continue;
   min[0]=Math.min(min[0],wx);min[1]=Math.min(min[1],wy);min[2]=Math.min(min[2],wz);
   max[0]=Math.max(max[0],wx);max[1]=Math.max(max[1],wy);max[2]=Math.max(max[2],wz);
   vertexCount++;
  }
 });
 if(!vertexCount)return null;
 return {min,max,size:[max[0]-min[0],max[1]-min[1],max[2]-min[2]],vertexCount};
}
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
 const bounds=measureReferenceVehicleBounds(root);
 const dimensions=bounds?{width:bounds.size[0],height:bounds.size[1],length:bounds.size[2]}:null;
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
