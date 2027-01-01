import test from 'node:test';
import assert from 'node:assert/strict';
import {createMspTerrainLodLifecycle} from '../src/mspTerrainLodLifecycle.js';
import {createRegionalTerrainLodPlan} from '../src/openWorldTerrainLod.js';

const chunk=(id,lod=0)=>({id,cx:id%2,cz:Math.floor(id/2),lod,positions:new Float32Array(9),indices:new Uint32Array([0,1,2])});

test('initial terrain chunks become resident under deterministic MSP lifecycle ownership',()=>{
 const applied=[],manager=createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0),chunk(1),chunk(2)],applyChunk:value=>applied.push(value.id)});
 const snapshot=manager.snapshot();
 assert.deepEqual(applied,[0,1,2]);
 assert.equal(snapshot.activeChunkCount,3);assert.equal(snapshot.residentCount,3);
 assert.equal(snapshot.loadingCount,0);assert.equal(snapshot.unloadingCount,0);
 assert.equal(manager.getChunkKey(0),'desk:-5:-5:terrain:lod:0');
});

test('LOD replacement loads new geometry before releasing the previous resident version',()=>{
 const applied=[],manager=createMspTerrainLodLifecycle({mapId:'attic',initialChunks:[chunk(0),chunk(1)],applyChunk:value=>applied.push(value.id+':'+value.lod)});
 const result=manager.applyChanged([chunk(0,1),chunk(1,2)]);
 assert.equal(result.applied,2);assert.equal(result.deferred,0);assert.equal(result.activeChunkCount,2);
 assert.deepEqual(applied,['0:0','1:0','0:1','1:2']);
 const snapshot=manager.snapshot();
 assert.equal(snapshot.residentCount,2);assert.equal(snapshot.loadingCount,0);assert.equal(snapshot.unloadingCount,0);
 assert.equal(manager.getChunkKey(0),'attic:-5:-5:terrain:lod:1');
 assert.equal(manager.getChunkKey(1),'attic:-4:-5:terrain:lod:2');
 assert.ok(snapshot.chunks.every(record=>record.status==='resident'));
});

test('failed terrain replacement keeps the old resident lifecycle record',()=>{
 const applied=[];let fail=false;
 const manager=createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0)],applyChunk:value=>{if(fail)throw new Error('geometry upload failed');applied.push(value.lod);}});
 fail=true;assert.throws(()=>manager.applyChanged([chunk(0,1)]),/geometry upload failed/);
 const snapshot=manager.snapshot();
 assert.equal(snapshot.residentCount,1);assert.equal(snapshot.loadingCount,0);assert.equal(snapshot.unloadingCount,0);
 assert.equal(manager.getChunkKey(0),'desk:-5:-5:terrain:lod:0');
 assert.equal(snapshot.failedCount,1);
});

test('terrain lifecycle rejects malformed initial chunk sets and insufficient replacement capacity',()=>{
 assert.throws(()=>createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[],applyChunk:()=>{}}),TypeError);
 assert.throws(()=>createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0)],applyChunk:()=>{},maxResidentChunks:1}),RangeError);
 assert.throws(()=>createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0),chunk(0)],applyChunk:()=>{}}),TypeError);
});


test('terrain chunk keys use signed world coordinates rather than transient array indices',()=>{
 const manager=createMspTerrainLodLifecycle({mapId:'coast',extent:2000,chunkSize:1000,initialChunks:[{...chunk(0),cx:0,cz:0},{...chunk(1),cx:1,cz:0}],applyChunk:()=>{}});
 assert.equal(manager.getChunkKey(0),'coast:-2:-2:terrain:lod:0');
 assert.equal(manager.getChunkKey(1),'coast:-1:-2:terrain:lod:0');
});

test('old geometry disposal is deferred until the previous lifecycle generation is released',()=>{
 let manager,disposed=false;
 manager=createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0)],applyChunk:value=>value.lod===0?null:()=>{disposed=true;assert.equal(manager.snapshot().chunks.some(record=>record.key==='desk:-5:-5:terrain:lod:0'),false);}});
 manager.applyChanged([chunk(0,1)]);assert.equal(disposed,true);
});


const testHeightAt=(x,z)=>Math.sin(x*.0017)*7+Math.cos(z*.0013)*11;

test('failed scene upload rolls terrain planner state back and leaves the replacement retryable',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt:testHeightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const initial=plan.chunks,first=plan.updateBudgeted(1750,0,{maxBuilds:1});let fail=true;
 assert.equal(first.length,1);const targetId=first[0].id,targetOriginal=first[0].previousLod;assert.notEqual(first[0].lod,targetOriginal);
 fail=false;
 const manager=createMspTerrainLodLifecycle({mapId:'rollback',initialChunks:initial,extent:2000,chunkSize:500,applyChunk:value=>{if(fail&&value.id===targetId)throw new Error('geometry upload failed');},onApplyFailure:chunk=>plan.rollbackChanged([chunk])});
 fail=true;
 const previousKey=manager.getChunkKey(targetId);
 assert.throws(()=>manager.applyChanged(first),/geometry upload failed/);
 assert.equal(plan.getCurrentLod(targetId),targetOriginal);
 assert.ok(plan.getPendingCount()>0);
 assert.equal(manager.getChunkKey(targetId),previousKey);
 assert.equal(manager.snapshot().failedCount,1);
 fail=false;
 const retry=plan.updateBudgeted(1750,0,{maxBuilds:1});
 assert.equal(retry.length,1);assert.equal(retry[0].lod,first[0].lod);
 const result=manager.applyChanged(retry);
 assert.equal(result.applied,1);assert.ok(plan.getPendingCount()>0,'other terrain chunks remain budgeted for later ticks');
 assert.equal(plan.getCurrentLod(targetId),retry[0].lod);
 assert.equal(manager.getChunkKey(targetId),'rollback:'+Math.floor((first[0].cx*500-2000)/500)+':'+Math.floor((first[0].cz*500-2000)/500)+':terrain:lod:'+retry[0].lod);
 assert.equal(manager.snapshot().residentCount,initial.length);
});
