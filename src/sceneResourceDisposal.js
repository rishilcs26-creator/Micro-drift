// Collect before disposing: many meshes and InstancedMeshes intentionally share
// geometry/material instances. Disposing during traversal can release the same
// GPU resource repeatedly and makes teardown order dependent on scene topology.
export function disposeUniqueSceneResources(root,{preserveGeometry=null}={}){
  if(!root||typeof root.traverse!=='function')throw new TypeError('A traversable scene root is required');
  const geometries=new Set(),materials=new Set();
  root.traverse(object=>{
    const geometry=object?.geometry;
    if(geometry&&geometry!==preserveGeometry&&typeof geometry.dispose==='function')geometries.add(geometry);
    const attached=object?.material;
    if(attached){
      for(const material of Array.isArray(attached)?attached:[attached]){
        if(material&&typeof material.dispose==='function')materials.add(material);
      }
    }
  });
  let geometryDisposals=0,materialDisposals=0,failures=0;
  for(const geometry of geometries){
    try{geometry.dispose();geometryDisposals++;}catch{failures++;}
  }
  for(const material of materials){
    try{material.dispose();materialDisposals++;}catch{failures++;}
  }
  return Object.freeze({geometryCount:geometries.size,materialCount:materials.size,
    geometryDisposals,materialDisposals,failures});
}
