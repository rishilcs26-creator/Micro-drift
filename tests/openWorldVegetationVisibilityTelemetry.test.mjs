import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshotOpenWorldVegetationVisibility} from '../src/openWorldVegetationVisibilityTelemetry.js';

test('visibility telemetry returns null before the controller exists',()=>{
 assert.equal(snapshotOpenWorldVegetationVisibility(null),null);
});
test('visibility telemetry reports batch, proxy and crossfade coverage',()=>{
 const snapshot=snapshotOpenWorldVegetationVisibility({batches:[
  {mesh:{visible:true},visible:true,proxyMesh:{visible:false},detailFade:0},
  {mesh:{visible:true},visible:true,proxyMesh:{visible:true},detailFade:.45},
  {mesh:{visible:false},visible:false,proxyMesh:null,detailFade:0},
  {mesh:{visible:true},visible:true,proxyMesh:{visible:true},detailFade:1}
 ],cursor:2,lastUpdate:{processed:128,changed:37,elapsedMilliseconds:.71,wallTimeDeferredCount:4,wallTimeBudgetExceeded:true}});
 assert.equal(snapshot.batchCount,4);assert.equal(snapshot.visibleBatchCount,3);assert.equal(snapshot.hiddenBatchCount,1);
 assert.equal(snapshot.visibleRatio,.75);assert.equal(snapshot.proxyBatchCount,3);assert.equal(snapshot.visibleProxyCount,2);
 assert.equal(snapshot.crossfadeBatchCount,1);assert.equal(snapshot.cursor,2);
 assert.equal(snapshot.lastSweepProcessed,128);assert.equal(snapshot.lastSweepChanged,37);
 assert.equal(snapshot.lastSweepElapsedMilliseconds,.71);assert.equal(snapshot.lastSweepDeferredCount,4);
 assert.equal(snapshot.lastSweepBudgetExceeded,true);assert.equal(snapshot.lastSweepComplete,false);
 assert.equal(snapshot.missingDetailMeshCount,0);assert.equal(snapshot.invalidDetailFadeCount,0);
 assert.equal(snapshot.visibilityStateMismatchCount,1);
 assert.ok(Object.isFrozen(snapshot));
});
test('visibility telemetry detects missing meshes, invalid fades and visibility mismatches',()=>{
 const snapshot=snapshotOpenWorldVegetationVisibility({batches:[
  {visible:true,mesh:null,proxyMesh:{visible:true},detailFade:1.2},
  {visible:false,mesh:{visible:true},proxyMesh:null,detailFade:0},
  {visible:false,mesh:{visible:false},proxyMesh:{visible:true},detailFade:0}
 ],cursor:0,lastUpdate:{processed:3,wallTimeDeferredCount:0}});
 assert.equal(snapshot.missingDetailMeshCount,1);
 assert.equal(snapshot.invalidDetailFadeCount,1);
 // Invalid fade values are counted separately; a finite positive fade still agrees with proxy visibility.
 assert.equal(snapshot.visibilityStateMismatchCount,2);
 assert.equal(snapshot.lastSweepComplete,true);
});
test('visibility telemetry handles empty and partially missing sweep state',()=>{
 const snapshot=snapshotOpenWorldVegetationVisibility({batches:[],cursor:0,lastUpdate:null});
 assert.equal(snapshot.batchCount,0);assert.equal(snapshot.visibleRatio,0);assert.equal(snapshot.lastSweepProcessed,0);
 assert.equal(snapshot.lastSweepComplete,false);
});
test('visibility telemetry does not mark a reset cursor complete from stale sweep data',()=>{
 const snapshot=snapshotOpenWorldVegetationVisibility({batches:[{visible:true,mesh:{visible:true}}],cursor:0,lastUpdate:{processed:0,wallTimeDeferredCount:0}});
 assert.equal(snapshot.lastSweepComplete,false);
});
test('visibility telemetry marks a completed round-robin pass',()=>{
 const snapshot=snapshotOpenWorldVegetationVisibility({batches:[{visible:true,mesh:{visible:true}}],cursor:0,lastUpdate:{processed:1,wallTimeDeferredCount:0}});
 assert.equal(snapshot.lastSweepComplete,true);
});
