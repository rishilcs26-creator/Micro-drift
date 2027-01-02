// Compact, read-only diagnostics for the time-sliced vegetation visibility controller.
export function snapshotOpenWorldVegetationVisibility(visibility){
 if(!visibility)return null;
 const batches=Array.isArray(visibility.batches)?visibility.batches:[];
 let visibleBatchCount=0,hiddenBatchCount=0,proxyBatchCount=0,visibleProxyCount=0,crossfadeBatchCount=0;
 let missingDetailMeshCount=0,visibilityStateMismatchCount=0,invalidDetailFadeCount=0;
 for(const batch of batches){
  if(batch?.visible)visibleBatchCount++;else hiddenBatchCount++;
  if(!batch?.mesh)missingDetailMeshCount++;
  if(batch?.proxyMesh){
   proxyBatchCount++;
   if(batch.proxyMesh.visible)visibleProxyCount++;
   const fade=batch.detailFade,validFade=Number.isFinite(fade)&&fade>=0&&fade<=1;
   if(!validFade)invalidDetailFadeCount++;
   if(batch.visible&&validFade&&fade>0&&fade<1)crossfadeBatchCount++;
  }
  if(batch?.mesh){
   const expectedDetailVisible=!!batch.visible&&(!batch.proxyMesh||!Number.isFinite(batch.detailFade)||batch.detailFade<1);
   if(!!batch.mesh.visible!==expectedDetailVisible)visibilityStateMismatchCount++;
  }
  if(batch?.proxyMesh){
   const expectedProxyVisible=!!batch.visible&&Number.isFinite(batch.detailFade)&&batch.detailFade>0;
   if(!!batch.proxyMesh.visible!==expectedProxyVisible)visibilityStateMismatchCount++;
  }
 }
 const last=visibility.lastUpdate&&typeof visibility.lastUpdate==='object'?visibility.lastUpdate:null;
 const processed=Number.isFinite(last?.processed)?last.processed:0;
 const deferred=Number.isFinite(last?.wallTimeDeferredCount)?last.wallTimeDeferredCount:0;
 const cursor=Number.isInteger(visibility.cursor)?visibility.cursor:0;
 return Object.freeze({
  batchCount:batches.length,visibleBatchCount,hiddenBatchCount,
  visibleRatio:batches.length?visibleBatchCount/batches.length:0,
  proxyBatchCount,visibleProxyCount,crossfadeBatchCount,
  missingDetailMeshCount,visibilityStateMismatchCount,invalidDetailFadeCount,
  cursor,
  lastSweepProcessed:processed,lastSweepChanged:Number.isFinite(last?.changed)?last.changed:0,
  lastSweepElapsedMilliseconds:Number.isFinite(last?.elapsedMilliseconds)?last.elapsedMilliseconds:0,
  lastSweepDeferredCount:deferred,lastSweepBudgetExceeded:last?.wallTimeBudgetExceeded===true,
  lastSweepComplete:batches.length>0&&processed>0&&cursor===0&&deferred===0
 });
}
