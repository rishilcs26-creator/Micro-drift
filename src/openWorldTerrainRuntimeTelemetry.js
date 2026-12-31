// Read-only bridge from the terrain LOD planner into browser QA snapshots.
// Planner byte counts describe typed-array geometry buffers, not total GPU residency.
export function snapshotOpenWorldTerrainRuntime({plan=null,meshes=null,mapId=null}={}){
 if(!plan)return null;
 if(typeof plan.getStats!=='function')throw new TypeError('Terrain LOD runtime snapshot requires a planner with getStats()');
 const stats=plan.getStats();
 if(!stats||!Number.isInteger(stats.chunkCount)||!Array.isArray(stats.lodCounts))throw new TypeError('Terrain LOD planner returned an invalid stats snapshot');
 const sceneMeshCount=Number.isInteger(meshes?.size)?meshes.size:0;
 return Object.freeze({mapId:typeof mapId==='string'?mapId:null,...stats,sceneMeshCount,sceneMeshCountMatchesPlan:sceneMeshCount===stats.chunkCount});
}
