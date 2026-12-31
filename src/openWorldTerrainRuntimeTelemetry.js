// Read-only bridge from the terrain LOD planner into browser QA snapshots.
// Planner byte counts describe typed-array geometry buffers, not total GPU residency.
export function snapshotOpenWorldTerrainRuntime({plan=null,meshes=null,mapId=null}={}){
 if(!plan)return null;
 if(typeof plan.getStats!=='function')throw new TypeError('Terrain LOD runtime snapshot requires a planner with getStats()');
 const stats=plan.getStats();
 if(!stats||!Number.isInteger(stats.chunkCount)||!Array.isArray(stats.lodCounts))throw new TypeError('Terrain LOD planner returned an invalid stats snapshot');
 const meshValues=meshes&&typeof meshes.values==='function'?[...meshes.values()]:[];
 const sceneMeshCount=Number.isInteger(meshes?.size)?meshes.size:meshValues.length;
 let actualPositionBufferBytes=0,actualIndexBufferBytes=0,missingPositionAttributeCount=0,missingIndexBufferCount=0;
 for(const mesh of meshValues){
  const geometry=mesh?.geometry;
  const positionArray=geometry?.attributes?.position?.array;
  const indexArray=geometry?.index?.array;
  if(positionArray&&Number.isFinite(positionArray.byteLength))actualPositionBufferBytes+=positionArray.byteLength;
  else missingPositionAttributeCount++;
  if(indexArray&&Number.isFinite(indexArray.byteLength))actualIndexBufferBytes+=indexArray.byteLength;
  else missingIndexBufferCount++;
 }
 return Object.freeze({mapId:typeof mapId==='string'?mapId:null,...stats,sceneMeshCount,sceneMeshCountMatchesPlan:sceneMeshCount===stats.chunkCount,actualPositionBufferBytes,actualIndexBufferBytes,actualGeometryBufferBytes:actualPositionBufferBytes+actualIndexBufferBytes,missingPositionAttributeCount,missingIndexBufferCount,geometryStructureValid:missingPositionAttributeCount===0&&missingIndexBufferCount===0&&sceneMeshCount===stats.chunkCount});
}
