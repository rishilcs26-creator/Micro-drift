// Read-only bridge from the terrain LOD planner into browser QA snapshots.
// Planner byte counts describe typed-array geometry buffers, not total GPU residency.
export function snapshotOpenWorldTerrainRuntime({plan=null,meshes=null,mapId=null,buildBudget=null}={}){
 if(!plan)return null;
 if(typeof plan.getStats!=='function'||typeof plan.getCurrentLod!=='function'||!Array.isArray(plan.segments))throw new TypeError('Terrain LOD runtime snapshot requires a compatible planner');
 const stats=plan.getStats();
 if(!stats||!Number.isInteger(stats.chunkCount)||!Array.isArray(stats.lodCounts))throw new TypeError('Terrain LOD planner returned an invalid stats snapshot');
 const meshEntries=meshes&&typeof meshes.entries==='function'?[...meshes.entries()]:[];
 const sceneMeshCount=Number.isInteger(meshes?.size)?meshes.size:meshEntries.length;
 let actualPositionBufferBytes=0,actualNormalBufferBytes=0,actualIndexBufferBytes=0,missingPositionAttributeCount=0,missingNormalAttributeCount=0,missingIndexBufferCount=0,unsupportedPositionArrayTypeCount=0,unsupportedNormalArrayTypeCount=0,unsupportedIndexArrayTypeCount=0,mismatchedChunkGeometryCount=0,unknownChunkMeshCount=0,nonFinitePositionValueCount=0,nonFiniteNormalValueCount=0,invalidIndexValueCount=0,outOfRangeIndexCount=0;
 for(const [id,mesh] of meshEntries){
  const geometry=mesh?.geometry,positionArray=geometry?.attributes?.position?.array,normalArray=geometry?.attributes?.normal?.array,indexArray=geometry?.index?.array;
  if(positionArray&&Number.isFinite(positionArray.byteLength)){actualPositionBufferBytes+=positionArray.byteLength;if(!(positionArray instanceof Float32Array))unsupportedPositionArrayTypeCount++;for(let i=0;i<positionArray.length;i++)if(!Number.isFinite(positionArray[i]))nonFinitePositionValueCount++;}
  else missingPositionAttributeCount++;
  if(normalArray&&Number.isFinite(normalArray.byteLength)){actualNormalBufferBytes+=normalArray.byteLength;if(!(normalArray instanceof Float32Array))unsupportedNormalArrayTypeCount++;for(let i=0;i<normalArray.length;i++)if(!Number.isFinite(normalArray[i]))nonFiniteNormalValueCount++;}
  else missingNormalAttributeCount++;
  if(indexArray&&Number.isFinite(indexArray.byteLength)){actualIndexBufferBytes+=indexArray.byteLength;if(!(indexArray instanceof Uint8Array||indexArray instanceof Uint16Array||indexArray instanceof Uint32Array))unsupportedIndexArrayTypeCount++;const vertexCount=positionArray?.length/3;for(let i=0;i<indexArray.length;i++){const index=indexArray[i];if(!Number.isInteger(index)||index<0)invalidIndexValueCount++;else if(Number.isFinite(vertexCount)&&index>=vertexCount)outOfRangeIndexCount++;}}
  else missingIndexBufferCount++;
  const lod=plan.getCurrentLod(id),segments=plan.segments[lod],expectedVertices=(segments+1)*(segments+1)+4*(segments+1),expectedIndices=segments*segments*6+4*segments*6;
  if(!Number.isInteger(lod)||!Number.isInteger(segments))unknownChunkMeshCount++;
  else if(!positionArray||!normalArray||!indexArray||positionArray.length!==expectedVertices*3||normalArray.length!==expectedVertices*3||indexArray.length!==expectedIndices)mismatchedChunkGeometryCount++;
 }
 const missingChunkMeshCount=Math.max(0,stats.chunkCount-sceneMeshCount),sceneMeshTopologyMatchesPlan=missingChunkMeshCount===0&&unknownChunkMeshCount===0&&mismatchedChunkGeometryCount===0&&sceneMeshCount===stats.chunkCount;
 const gridColumns=Math.sqrt(stats.chunkCount),expectedAdjacentChunkPairs=Number.isInteger(gridColumns)?2*gridColumns*(gridColumns-1):null;
 const adjacencyCoverageValid=expectedAdjacentChunkPairs!==null&&stats.activeAdjacentChunkPairs===expectedAdjacentChunkPairs&&stats.desiredAdjacentChunkPairs===expectedAdjacentChunkPairs;
 const activeLodContinuityValid=adjacencyCoverageValid&&stats.activeLodDiscontinuityCount===0&&stats.maxActiveAdjacentLodDelta<=1;
 const desiredLodContinuityValid=adjacencyCoverageValid&&stats.desiredLodDiscontinuityCount===0&&stats.maxDesiredAdjacentLodDelta<=1;
 const actualGeometryBufferBytes=actualPositionBufferBytes+actualNormalBufferBytes+actualIndexBufferBytes,geometryBufferAccountingDeltaBytes=actualGeometryBufferBytes-stats.activeGeometryBytes,geometryBufferAccountingMatchesPlan=geometryBufferAccountingDeltaBytes===0;
 return Object.freeze({mapId:typeof mapId==='string'?mapId:null,...stats,buildBudget:buildBudget&&typeof buildBudget==='object'?Object.freeze({...buildBudget}):null,expectedAdjacentChunkPairs,adjacencyCoverageValid,activeLodContinuityValid,desiredLodContinuityValid,sceneMeshCount,sceneMeshCountMatchesPlan:sceneMeshCount===stats.chunkCount,missingChunkMeshCount,unknownChunkMeshCount,mismatchedChunkGeometryCount,sceneMeshTopologyMatchesPlan,actualPositionBufferBytes,actualNormalBufferBytes,actualIndexBufferBytes,actualGeometryBufferBytes,geometryBufferAccountingDeltaBytes,geometryBufferAccountingMatchesPlan,missingPositionAttributeCount,missingNormalAttributeCount,missingIndexBufferCount,unsupportedPositionArrayTypeCount,unsupportedNormalArrayTypeCount,unsupportedIndexArrayTypeCount,nonFinitePositionValueCount,nonFiniteNormalValueCount,invalidIndexValueCount,outOfRangeIndexCount,geometryStructureValid:sceneMeshTopologyMatchesPlan&&geometryBufferAccountingMatchesPlan&&missingPositionAttributeCount===0&&missingNormalAttributeCount===0&&missingIndexBufferCount===0&&unsupportedPositionArrayTypeCount===0&&unsupportedNormalArrayTypeCount===0&&unsupportedIndexArrayTypeCount===0&&nonFinitePositionValueCount===0&&nonFiniteNormalValueCount===0&&invalidIndexValueCount===0&&outOfRangeIndexCount===0});
}
