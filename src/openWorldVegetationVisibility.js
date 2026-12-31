export function createOpenWorldVisibilityBatch(mesh,cell,{cellSize=500,enterDistance=1800,exitDistance=enterDistance*1.12,proxyMesh=null,detailDistance=1200,detailExitDistance=detailDistance*1.15}={}) {
  if(!mesh||typeof mesh!=='object')throw new TypeError('A vegetation mesh is required');
  if(!cell||!Number.isInteger(cell.x)||!Number.isInteger(cell.z))throw new TypeError('A spatial cell with integer x/z coordinates is required');
  if(!Number.isFinite(cellSize)||cellSize<32||cellSize>4000)throw new RangeError('Cell size must be between 32 and 4000 metres');
  if(!Number.isFinite(enterDistance)||enterDistance<0)throw new RangeError('Enter distance must be a non-negative finite number');
  if(!Number.isFinite(exitDistance)||exitDistance<enterDistance)throw new RangeError('Exit distance must be finite and at least the enter distance');
  if(proxyMesh!==null&&(!proxyMesh||typeof proxyMesh!=='object'||proxyMesh===mesh))throw new TypeError('A distinct far-density proxy mesh is required');
  if(!Number.isFinite(detailDistance)||detailDistance<0)throw new RangeError('Detail distance must be a non-negative finite number');
  if(!Number.isFinite(detailExitDistance)||detailExitDistance<detailDistance)throw new RangeError('Detail exit distance must be at least the detail distance');
  const batch={mesh,proxyMesh,detailVisible:true,detailDistanceSq:detailDistance*detailDistance,detailExitDistanceSq:detailExitDistance*detailExitDistance,minX:cell.x*cellSize,maxX:(cell.x+1)*cellSize,minZ:cell.z*cellSize,maxZ:(cell.z+1)*cellSize,enterDistanceSq:enterDistance*enterDistance,exitDistanceSq:exitDistance*exitDistance,visible:mesh.visible!==false};
  // A new batch starts in detailed mode; never expose both representations
  // while waiting for its first distance-budgeted visibility update.
  if(proxyMesh)proxyMesh.visible=false;
  return batch;
}

function updateBatchVisibility(batch,x,z){
  if(!batch||!batch.mesh)return false;
  const dx=x<batch.minX?batch.minX-x:x>batch.maxX?x-batch.maxX:0;
  const dz=z<batch.minZ?batch.minZ-z:z>batch.maxZ?z-batch.maxZ:0;
  const distanceSq=dx*dx+dz*dz;
  const nextVisible=batch.visible?distanceSq<=batch.exitDistanceSq:distanceSq<=batch.enterDistanceSq;
  const nextDetailVisible=batch.proxyMesh?(batch.detailVisible?distanceSq<=batch.detailExitDistanceSq:distanceSq<=batch.detailDistanceSq):true;
  if(nextVisible===batch.visible&&nextDetailVisible===batch.detailVisible)return false;
  batch.visible=nextVisible;batch.detailVisible=nextDetailVisible;
  batch.mesh.visible=nextVisible&&nextDetailVisible;
  if(batch.proxyMesh)batch.proxyMesh.visible=nextVisible&&!nextDetailVisible;
  return true;
}

// Spread large scenery visibility sweeps across physics frames. The cursor is
// caller-owned so map rebuilds can reset it and each invocation has a hard cap.
export function updateOpenWorldVisibilityBatchesBudgeted(batches,x,z,{maxUpdates=128,cursor=0}={}){
  if(!Array.isArray(batches))throw new TypeError('Visibility batches must be an array');
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('Player coordinates must be finite');
  if(!Number.isInteger(maxUpdates)||maxUpdates<1||maxUpdates>100000)throw new RangeError('Visibility update budget must be an integer from 1 to 100000');
  if(!Number.isInteger(cursor))throw new TypeError('Visibility cursor must be an integer');
  const length=batches.length;
  if(!length)return Object.freeze({changed:0,processed:0,nextCursor:0});
  const start=((cursor%length)+length)%length,processed=Math.min(maxUpdates,length);
  let changed=0;
  for(let i=0;i<processed;i++)if(updateBatchVisibility(batches[(start+i)%length],x,z))changed++;
  return Object.freeze({changed,processed,nextCursor:(start+processed)%length});
}

export function updateOpenWorldVisibilityBatches(batches,x,z){
  const result=updateOpenWorldVisibilityBatchesBudgeted(batches,x,z,{maxUpdates:Math.max(1,batches?.length||0),cursor:0});
  return result.changed;
}
