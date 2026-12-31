import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainCliffTransitionPlan} from '../src/openWorldMountainCliffTransitions.js';
const peaks=Array.from({length:18},(_,i)=>{const a=i/18*Math.PI*2,r=1850+(i%3)*280;return{x:Math.cos(a)*r,z:Math.sin(a)*r,height:150+(i%4)*34,width:130};});
test('builds bounded faceted cliff and talus geometry with vertex colours',()=>{const p=createMountainCliffTransitionPlan({peaks});assert.equal(p.peakCount,18);assert.equal(p.facetCount,90);assert.equal(p.vertexCount,90*6);assert.equal(p.colors.length,p.vertexCount*3);assert.equal(p.triangleCount,90*4);assert.ok(p.indices.every(i=>i>=0&&i<p.vertexCount));});
test('fixed seeds produce stable geometry',()=>assert.deepEqual(createMountainCliffTransitionPlan({peaks,seed:12}),createMountainCliffTransitionPlan({peaks,seed:12})));
test('seed variation changes cliff facets without changing topology',()=>{const a=createMountainCliffTransitionPlan({peaks,seed:1}),b=createMountainCliffTransitionPlan({peaks,seed:2});assert.equal(a.indices.length,b.indices.length);assert.notDeepEqual(a.positions,b.positions);});
test('caps peak count and rejects invalid geometry settings',()=>{const p=createMountainCliffTransitionPlan({peaks,maxPeaks:7});assert.equal(p.peakCount,7);assert.throws(()=>createMountainCliffTransitionPlan({peaks,facetsPerPeak:12}),RangeError);assert.throws(()=>createMountainCliffTransitionPlan({peaks,talusDepth:2}),RangeError);assert.throws(()=>createMountainCliffTransitionPlan({peaks:[]}),RangeError);});

test('destination cliff palette controls faceted stone, talus and foothill vertex colours',()=>{
 const palette={facets:[[.8,.4,.2],[.7,.35,.18],[.6,.3,.15],[.5,.25,.12],[.4,.2,.1],[.3,.15,.08]],talus:[.2,.12,.06],foothill:[.1,.25,.08]};
 const p=createMountainCliffTransitionPlan({peaks:peaks.slice(0,1),palette});
 assert.deepEqual(p.colors.slice(0,3),palette.talus);
 assert.deepEqual(p.colors.slice(6,9),palette.facets[0]);
 assert.deepEqual(p.colors.slice(12,15),palette.foothill);
 assert.throws(()=>createMountainCliffTransitionPlan({peaks,palette:{facets:[],talus:[0,0,0],foothill:[0,0,0]}}),RangeError);
});
