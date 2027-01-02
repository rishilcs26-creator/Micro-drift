// Compact, read-only diagnostics for the time-sliced vegetation visibility controller.
export function snapshotOpenWorldVegetationVisibility(visibility){
 if(!visibility)return null;
 const batches=Array.isArray(visibility.batches)?visibility.batches:[];
 let visibleBatchCount=0,hiddenBatchCount=0,proxyBatchCount=0,visibleProxyCount=0,crossfadeBatchCount=0;
 for(const batch of batches){
  if(batch?.visible)visibleBatchCount++;else hiddenBatchCount++;
  if(batch?.proxyMesh){proxyBatchCount++;if(batch.proxyMesh.visible)visibleProxyCount++;if(batch.visible&&batch.detailFade>0&&batch.detailFade<1)crossfadeBatchCount++;}
 }
 const last=visibility.lastUpdate&&typeof visibility.lastUpdate==='object'?visibility.lastUpdate:null;
 const processed=Number.isFinite(last?.processed)?last.processed:0;
 const deferred=Number.isFinite(last?.wallTimeDeferredCount)?last.wallTimeDeferredCount:0;
 return Object.freeze({
  batchCount:batches.length,visibleBatchCount,hiddenBatchCount,
  visibleRatio:batches.length?visibleBatchCount/batches.length:0,
  proxyBatchCount,visibleProxyCount,crossfadeBatchCount,
  cursor:Number.isInteger(visibility.cursor)?visibility.cursor:0,
  lastSweepProcessed:processed,lastSweepChanged:Number.isFinite(last?.changed)?last.changed:0,
  lastSweepElapsedMilliseconds:Number.isFinite(last?.elapsedMilliseconds)?last.elapsedMilliseconds:0,
  lastSweepDeferredCount:deferred,lastSweepBudgetExceeded:last?.wallTimeBudgetExceeded===true,
  lastSweepComplete:batches.length>0&&Number.isInteger(visibility.cursor)&&visibility.cursor===0&&deferred===0
 });
}
