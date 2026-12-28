import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainRockStrataPlan} from '../src/openWorldMountainRockStrata.js';
const peaks=Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,r=1800+(i%3)*350;return{x:Math.cos(a)*r,z:Math.sin(a)*r,height:140+(i%4)*28,width:130};});
test('creates bounded layered rock ribbons with valid indexed geometry',()=>{const p=createMountainRockStrataPlan({peaks});assert.equal(p.strataCount,54);assert.equal(p.vertexCount,54*38);assert.equal(p.triangleCount,54*18*2);assert.ok(p.indices.every(i=>i>=0&&i<p.vertexCount));});
test('strata placement is deterministic for a fixed seed',()=>{assert.deepEqual(createMountainRockStrataPlan({peaks,seed:17}),createMountainRockStrataPlan({peaks,seed:17}));});
test('different seeds vary surface relief without changing topology',()=>{const a=createMountainRockStrataPlan({peaks,seed:1}),b=createMountainRockStrataPlan({peaks,seed:2});assert.equal(a.indices.length,b.indices.length);assert.notDeepEqual(a.positions,b.positions);});
test('rejects malformed peaks and excessive geometry settings',()=>{assert.throws(()=>createMountainRockStrataPlan({peaks:[]}),RangeError);assert.throws(()=>createMountainRockStrataPlan({peaks,strataPerSlope:9}),RangeError);assert.throws(()=>createMountainRockStrataPlan({peaks,relief:20}),RangeError);});
