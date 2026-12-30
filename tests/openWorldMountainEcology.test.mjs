import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainEcologyPlan} from '../src/openWorldMountainEcology.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';
const angularSegments=48,radialSegments=8,innerRadius=1000,outerRadius=2600;
const terrain=Array.from({length:(radialSegments+1)*(angularSegments+1)},(_,i)=>{const r=Math.floor(i/(angularSegments+1)),a=i%(angularSegments+1),radius=innerRadius+(outerRadius-innerRadius)*r/radialSegments,angle=a/angularSegments*Math.PI*2;return[Math.cos(angle)*radius,72+Math.sin(angle*3)*32,Math.sin(angle)*radius];}).flat();
const args={terrain,angularSegments,radialSegments,innerRadius,outerRadius,coniferCount:35,broadleafCount:24,scrubCount:45};
test('creates bounded ecological groups on terrain',()=>{const p=createMountainEcologyPlan(args);assert.ok(p.coniferCount<=35&&p.broadleafCount<=24&&p.scrubCount<=45);for(const item of [...p.conifers,...p.broadleaf,...p.scrub])assert.ok(Number.isFinite(item.x)&&Number.isFinite(item.y)&&Number.isFinite(item.z)&&item.scale>0);});
test('repeats identical grove placement for the same seed',()=>assert.deepEqual(createMountainEcologyPlan({...args,seed:8}),createMountainEcologyPlan({...args,seed:8})));
test('different seeds change ecological placement',()=>assert.notDeepEqual(createMountainEcologyPlan({...args,seed:2}).conifers,createMountainEcologyPlan({...args,seed:3}).conifers));
test('rejects malformed grids and unsafe population caps',()=>{assert.throws(()=>createMountainEcologyPlan({terrain:[]}),RangeError);assert.throws(()=>createMountainEcologyPlan({...args,coniferCount:999}),RangeError);});

test('mountain trees and scrub stay clear of mapped road envelopes',()=>{
 const road={x:0,z:1800,length:900,width:10,yaw:Math.PI/2};
 const p=createMountainEcologyPlan({...args,roads:[road],roadClearance:16,seed:27});
 for(const item of [...p.conifers,...p.broadleaf,...p.scrub])assert.ok(distanceToRoadEnvelope(item.x,item.z,road)>=16);
});
test('rejects malformed mountain road descriptors',()=>assert.throws(()=>createMountainEcologyPlan({...args,roads:[{x:0,z:0}]}),RangeError));
