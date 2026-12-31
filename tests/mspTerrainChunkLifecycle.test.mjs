import test from 'node:test';
import assert from 'node:assert/strict';
import {createMspTerrainChunkLifecycle} from '../src/mspTerrainChunkLifecycle.js';
const chunk=(id,cx,cz,lod)=>({id,cx,cz,lod,positions:new Float32Array([0,0,0]),indices:new Uint32Array([0])});

test('registers terrain chunks as resident under stable signed world chunk keys',()=>{
 const s=createMspTerrainChunkLifecycle({mapId:'desk',extent:2000,chunkSize:1000});const applied=[];
 assert.equal(s.registerChunk(chunk(0,0,0,0),c=>applied.push(c.lod)),true);
 const snap=s.snapshot();assert.equal(snap.activeChunks,1);assert.equal(snap.lifecycle.residentCount,1);assert.equal(snap.activeChunkKeys[0].key,'desk:-2:-2:terrain:lod:0');assert.deepEqual(applied,[0]);
});

test('player pins the current terrain chunk and its available eight neighbours',()=>{
 const s=createMspTerrainChunkLifecycle({mapId:'desk',extent:2000,chunkSize:1000});
 for(let cz=0;cz<4;cz++)for(let cx=0;cx<4;cx++){const id=cz*4+cx;s.registerChunk(chunk(id,cx,cz,0),()=>{});}
 assert.deepEqual(s.updatePins(-1500,-1500),{centerChunkId:0,pinnedChunks:4});assert.equal(s.snapshot().lifecycle.chunks.filter(c=>c.pinCount>0).length,4);
 assert.deepEqual(s.updatePins(0,0),{centerChunkId:10,pinnedChunks:9});assert.equal(s.snapshot().lifecycle.chunks.filter(c=>c.pinCount>0).length,9);
});

test('LOD replacement loads the new generation before unloading and disposing the old geometry',()=>{
 const s=createMspTerrainChunkLifecycle({mapId:'desk',extent:2000,chunkSize:1000});let disposed=0,activeLod=null;
 s.registerChunk(chunk(0,0,0,0),c=>{activeLod=c.lod;});s.updatePins(-1500,-1500);
 const changed=s.replaceChunk(chunk(0,0,0,1),c=>{activeLod=c.lod;return ()=>{disposed++;};});
 assert.equal(changed,true);assert.equal(activeLod,1);assert.equal(disposed,1);
 const snap=s.snapshot();assert.equal(snap.activeChunks,1);assert.equal(snap.lifecycle.residentCount,1);assert.equal(snap.lifecycle.unloadingCount,0);assert.equal(snap.lifecycle.chunks[0].key,'desk:-2:-2:terrain:lod:1');assert.equal(snap.lifecycle.chunks[0].pinCount,1);
});

test('failed geometry application retains the old resident chunk and pin',()=>{
 const s=createMspTerrainChunkLifecycle({mapId:'desk',extent:2000,chunkSize:1000});let activeLod=0;
 s.registerChunk(chunk(0,0,0,0),c=>{activeLod=c.lod;});s.updatePins(-1500,-1500);
 assert.throws(()=>s.replaceChunk(chunk(0,0,0,2),()=>{throw new Error('mesh build failed');}),/mesh build failed/);
 const snap=s.snapshot();assert.equal(activeLod,0);assert.equal(snap.activeChunks,1);assert.equal(snap.lifecycle.residentCount,1);assert.equal(snap.lifecycle.queuedCount,0);assert.equal(snap.lifecycle.chunks[0].pinCount,1);assert.match(snap.lifecycle.chunks[0].key,/lod:0$/);
});

test('repeated chunk registration is idempotent and invalid world inputs fail closed',()=>{
 const s=createMspTerrainChunkLifecycle({mapId:'desk',extent:2000,chunkSize:1000});let calls=0;const apply=()=>{calls++;};
 assert.equal(s.registerChunk(chunk(0,0,0,0),apply),true);assert.equal(s.registerChunk(chunk(0,0,0,0),apply),false);assert.equal(calls,1);
 assert.throws(()=>createMspTerrainChunkLifecycle({mapId:'',extent:1}),/invalid/);assert.throws(()=>s.updatePins(NaN,0),/finite/);assert.throws(()=>s.replaceChunk(null,apply),/required/);
});
