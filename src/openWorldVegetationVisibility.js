import {getOpenWorldVegetationLodFade} from './openWorldVegetationLodFade.js?v=build-295-dithered-vegetation-lod-transitions-1';
export function createOpenWorldVisibilityBatch(mesh,cell,{cellSize=500,enterDistance=1800,exitDistance=enterDistance*1.12,proxyMesh=null,detailDistance=1200,detailExitDistance=detailDistance*1.15}={}) {
  if(!mesh||typeof mesh!=='object')throw new TypeError('A vegetation mesh is required');
  if(!cell||!Number.isInteger(cell.x)||!Number.isInteger(cell.z))throw new TypeError('A spatial cell with integer x/z coordinates is required');
  if(!Number.isFinite(cellSize)||cellSize<32||cellSize>4000)throw new RangeError('Cell size must be between 32 and 4000 metres');
  if(!Number.isFinite(enterDistance)||enterDistance<0)throw new RangeError('Enter distance must be a non-negative finite number');
  if(!Number.isFinite(exitDistance)||exitDistance<enterDistance)throw new RangeError('Exit distance must be finite and at least the enter distance');
  if(proxyMesh!==null&&(!proxyMesh||typeof proxyMesh!=='object'||proxyMesh===mesh))throw new TypeError('A distinct far-density proxy mesh is required');
  if(!Number.isFinite(detailDistance)||detailDistance<0)throw new RangeError('Detail distance must be a non-negative finite number');
  if(!Number.isFinite(detailExitDistance)||detailExitDistance<detailDistance)throw new RangeError('Detail exit distance must be at least the detail distance');
  const batch={mesh,proxyMesh,detailVisible:true,detailFade:0,detailDistance,detailExitDistance,minX:cell.x*cellSize,maxX:(cell.x+1)*cellSize,minZ:cell.z*cellSize,maxZ:(cell.z+1)*cellSize,enterDistanceSq:enterDistance*enterDistance,exitDistanceSq:exitDistance*exitDistance,visible:mesh.visible!==false};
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
  const nextDetailFade=batch.proxyMesh?getOpenWorldVegetationLodFade(Math.sqrt(distanceSq),{startDistance:batch.detailDistance,endDistance:batch.detailExitDistance}):0;
  const nextDetailVisible=nextDetailFade<1;
  if(nextVisible===batch.visible&&Math.abs(nextDetailFade-batch.detailFade)<1e-5)return false;
  // Complementary screen-space dithering keeps the detailed mesh and its far
  // proxy coverage complementary throughout the transition band.
  const previousMeshVisible=batch.visible&&batch.detailFade<1;
  const previousProxyVisible=batch.proxyMesh?batch.visible&&batch.detailFade>0:false;
  try{
    batch.mesh.visible=nextVisible&&nextDetailFade<1;
    if(batch.proxyMesh)batch.proxyMesh.visible=nextVisible&&nextDetailFade>0;
  }catch(error){
    try{batch.mesh.visible=previousMeshVisible;}catch{}
    if(batch.proxyMesh)try{batch.proxyMesh.visible=previousProxyVisible;}catch{}
    throw error;
  }
  batch.visible=nextVisible;batch.detailVisible=nextDetailVisible;batch.detailFade=nextDetailFade;
  if(batch.mesh.userData)batch.mesh.userData.macroDriftVegetationLodFade=nextDetailFade;
  if(batch.proxyMesh?.userData)batch.proxyMesh.userData.macroDriftVegetationLodFade=nextDetailFade;
  return true;
}

function defaultVisibilityClock(){return globalThis.performance?.now?.()??Date.now();}

// Spread large scenery visibility sweeps across physics frames. The cursor is
// caller-owned so map rebuilds can reset it. Both an item cap and a soft wall
// time cap bound each slice; one item is always allowed to guarantee progress.
export function updateOpenWorldVisibilityBatchesBudgeted(batches,x,z,{maxUpdates=128,cursor=0,maxMillisecondsPerTick=Infinity,now=defaultVisibilityClock}={}){
  if(!Array.isArray(batches))throw new TypeError('Visibility batches must be an array');
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('Player coordinates must be finite');
  if(!Number.isInteger(maxUpdates)||maxUpdates<1||maxUpdates>100000)throw new RangeError('Visibility update budget must be an integer from 1 to 100000');
  if(!Number.isInteger(cursor))throw new TypeError('Visibility cursor must be an integer');
  if(!(maxMillisecondsPerTick===Infinity||(Number.isFinite(maxMillisecondsPerTick)&&maxMillisecondsPerTick>0))||typeof now!=='function')throw new RangeError('Visibility wall-time budget must be positive and finite, or Infinity, with a clock function');
  const length=batches.length;
  if(!length)return Object.freeze({changed:0,processed:0,nextCursor:0,elapsedMilliseconds:0,wallTimeDeferredCount:0,wallTimeBudgetExceeded:false});
  let lastClock=now();
  if(!Number.isFinite(lastClock))throw new RangeError('Visibility clock must return finite monotonic milliseconds');
  const startedAt=lastClock,readClock=()=>{const value=now();if(!Number.isFinite(value))throw new RangeError('Visibility clock must return finite monotonic milliseconds');lastClock=Math.max(lastClock,value);return lastClock;};
  const start=((cursor%length)+length)%length,targetCount=Math.min(maxUpdates,length);
  let changed=0,processed=0,wallTimeDeferredCount=0;
  for(let i=0;i<targetCount;i++){
    // Always process one item to prevent a tiny allowance or clock jitter from
    // permanently pinning the cursor at the same batch.
    if(processed>0&&readClock()-startedAt>=maxMillisecondsPerTick){wallTimeDeferredCount=targetCount-processed;break;}
    if(updateBatchVisibility(batches[(start+i)%length],x,z))changed++;
    processed++;
  }
  const elapsedMilliseconds=readClock()-startedAt;
  return Object.freeze({changed,processed,nextCursor:(start+processed)%length,elapsedMilliseconds,wallTimeDeferredCount,wallTimeBudgetExceeded:wallTimeDeferredCount>0});
}

export function updateOpenWorldVisibilityBatches(batches,x,z){
  const result=updateOpenWorldVisibilityBatchesBudgeted(batches,x,z,{maxUpdates:Math.max(1,batches?.length||0),cursor:0});
  return result.changed;
}
