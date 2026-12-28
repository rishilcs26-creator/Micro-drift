import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainPoolWetRockPlan} from '../src/openWorldMountainWetRocks.js';
const pools=Array.from({length:5},(_,i)=>({x:i*30,y:12+i,z:-i*20,rx:15,rz:11,angle:.4*i}));
test('creates bounded waterline rock ribbons and foam geometry',()=>{const p=createMountainPoolWetRockPlan({pools});assert.equal(p.patchCount,4);assert.ok(p.wetPositions.length>0);assert.ok(p.wetIndices.length>0);assert.ok(p.foamPositions.length>0);assert.ok(p.foamIndices.length>0);});
test('is deterministic for a fixed seed and varies with seed',()=>{const a=createMountainPoolWetRockPlan({pools,seed:7});const b=createMountainPoolWetRockPlan({pools,seed:7});const c=createMountainPoolWetRockPlan({pools,seed:8});assert.deepEqual(a,b);assert.notDeepEqual(a.wetPositions,c.wetPositions);});
test('can omit foam while preserving wet-rock transitions',()=>{const p=createMountainPoolWetRockPlan({pools,foam:false});assert.ok(p.wetPositions.length);assert.equal(p.foamPositions.length,0);assert.equal(p.foamIndices.length,0);});
test('rejects invalid settings and ignores malformed pools',()=>{assert.throws(()=>createMountainPoolWetRockPlan({pools,maxPatches:7}),RangeError);assert.throws(()=>createMountainPoolWetRockPlan({pools,segments:8}),RangeError);const p=createMountainPoolWetRockPlan({pools:[null,{x:NaN,y:0,z:0,rx:2,rz:2,angle:0}]});assert.equal(p.patchCount,0);});
