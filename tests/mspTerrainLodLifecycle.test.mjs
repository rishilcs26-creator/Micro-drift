import test from 'node:test';
import assert from 'node:assert/strict';
import {createMspTerrainLodLifecycle} from '../src/mspTerrainLodLifecycle.js';

const chunk=(id,lod=0)=>({id,cx:id%2,cz:Math.floor(id/2),lod,positions:new Float32Array(9),indices:new Uint32Array([0,1,2])});

test('initial terrain chunks become resident under deterministic MSP lifecycle ownership',()=>{
 const applied=[],manager=createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0),chunk(1),chunk(2)],applyChunk:value=>applied.push(value.id)});
 const snapshot=manager.snapshot();
 assert.deepEqual(applied,[0,1,2]);
 assert.equal(snapshot.activeChunkCount,3);assert.equal(snapshot.residentCount,3);
 assert.equal(snapshot.loadingCount,0);assert.equal(snapshot.unloadingCount,0);
 assert.equal(manager.getChunkKey(0),'desk:terrain:0:lod:0');
});

test('LOD replacement loads new geometry before releasing the previous resident version',()=>{
 const applied=[],manager=createMspTerrainLodLifecycle({mapId:'attic',initialChunks:[chunk(0),chunk(1)],applyChunk:value=>applied.push(value.id+':'+value.lod)});
 const result=manager.applyChanged([chunk(0,1),chunk(1,2)]);
 assert.equal(result.applied,2);assert.equal(result.deferred,0);assert.equal(result.activeChunkCount,2);
 assert.deepEqual(applied,['0:0','1:0','0:1','1:2']);
 const snapshot=manager.snapshot();
 assert.equal(snapshot.residentCount,2);assert.equal(snapshot.loadingCount,0);assert.equal(snapshot.unloadingCount,0);
 assert.equal(manager.getChunkKey(0),'attic:terrain:0:lod:1');
 assert.equal(manager.getChunkKey(1),'attic:terrain:1:lod:2');
 assert.ok(snapshot.chunks.every(record=>record.status==='resident'));
});

test('failed terrain replacement keeps the old resident lifecycle record',()=>{
 const applied=[];let fail=false;
 const manager=createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0)],applyChunk:value=>{if(fail)throw new Error('geometry upload failed');applied.push(value.lod);}});
 fail=true;assert.throws(()=>manager.applyChanged([chunk(0,1)]),/geometry upload failed/);
 const snapshot=manager.snapshot();
 assert.equal(snapshot.residentCount,1);assert.equal(snapshot.loadingCount,0);assert.equal(snapshot.unloadingCount,0);
 assert.equal(manager.getChunkKey(0),'desk:terrain:0:lod:0');
 assert.equal(snapshot.failedCount,1);
});

test('terrain lifecycle rejects malformed initial chunk sets and insufficient replacement capacity',()=>{
 assert.throws(()=>createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[],applyChunk:()=>{}}),TypeError);
 assert.throws(()=>createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0)],applyChunk:()=>{},maxResidentChunks:1}),RangeError);
 assert.throws(()=>createMspTerrainLodLifecycle({mapId:'desk',initialChunks:[chunk(0),chunk(0)],applyChunk:()=>{}}),TypeError);
});
