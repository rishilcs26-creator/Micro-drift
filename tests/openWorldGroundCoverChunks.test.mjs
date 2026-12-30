import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionOpenWorldGroundCover} from '../src/openWorldGroundCoverChunks.js';
const sample=[{x:-4100,z:-3900,scale:1,rotation:0,variant:0},{x:-3900,z:-3800,scale:1,rotation:0,variant:1},{x:100,z:100,scale:1,rotation:0,variant:2},{x:4100,z:3900,scale:1,rotation:0,variant:0}];
test('ground cover is partitioned into deterministic spatial batches',()=>{const p=partitionOpenWorldGroundCover(sample);assert.equal(p.count,4);assert.equal(p.chunks.length,3);assert.deepEqual(p.chunks.map(c=>c.id),[0,12,24]);assert.equal(p.chunks[0].count,2);});
test('each tuft appears exactly once and chunk centers are stable',()=>{const p=partitionOpenWorldGroundCover(sample),items=p.chunks.flatMap(c=>c.grass);assert.equal(items.length,sample.length);assert.deepEqual(items,sample);assert.equal(p.chunks[1].centerX,700);assert.equal(p.chunks[1].centerZ,700);});
test('out-of-envelope and malformed tufts are excluded',()=>{const p=partitionOpenWorldGroundCover([...sample,{x:5000,z:0},{x:NaN,z:0},null]);assert.equal(p.count,4);});
test('invalid bounds and excessive batch budgets are rejected',()=>{assert.throws(()=>partitionOpenWorldGroundCover(sample,{chunkSize:20}));assert.throws(()=>partitionOpenWorldGroundCover(sample,{maxChunks:2}),/budget/);});
