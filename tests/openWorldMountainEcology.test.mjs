import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainEcologyPlan,getMountainEcologyAltitudeSuitability} from '../src/openWorldMountainEcology.js';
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

test('mountain species altitude suitability blends smoothly across forest and alpine ecotones',()=>{for(const kind of ['conifer','broadleaf','scrub']){const samples=Array.from({length:301},(_,i)=>getMountainEcologyAltitudeSuitability(kind,i-20));assert.ok(samples.every(v=>Number.isFinite(v)&&v>=0&&v<=1));assert.ok(samples.some(v=>v>0&&v<1),kind+' has transition bands');}assert.equal(getMountainEcologyAltitudeSuitability('conifer',38),0);assert.equal(getMountainEcologyAltitudeSuitability('conifer',54),1);assert.equal(getMountainEcologyAltitudeSuitability('conifer',198),0);assert.equal(getMountainEcologyAltitudeSuitability('unknown',80),0);assert.equal(getMountainEcologyAltitudeSuitability('scrub',NaN),0);});
test('ecology candidates retain altitude-transition weights for continuous treeline density',()=>{const p=createMountainEcologyPlan({...args,seed:11});for(const item of [...p.conifers,...p.broadleaf,...p.scrub]){assert.ok(item.altitudeSuitability>0&&item.altitudeSuitability<=1);assert.ok(Math.abs(item.altitudeSuitability-getMountainEcologyAltitudeSuitability(item.kind,item.y))<1e-12);}});

test('mountain forest density fades smoothly away from road clear zones',()=>{const road={x:0,z:1800,length:900,width:10,yaw:Math.PI/2};const p=createMountainEcologyPlan({...args,roads:[road],roadClearance:16,roadEdgeFadeDistance:140,roadEdgeMinimumDensity:.2,seed:27});assert.ok(p.coniferCount+p.broadleafCount+p.scrubCount>0);for(const item of [...p.conifers,...p.broadleaf,...p.scrub]){assert.ok(item.roadDistance>=16);assert.ok(item.roadEdgeSuitability>=.2&&item.roadEdgeSuitability<=1);assert.ok(Math.abs(item.roadEdgeSuitability-(.2+.8*((Math.max(0,Math.min(1,(item.roadDistance-16)/(140-16))) )**2*(3-2*Math.max(0,Math.min(1,(item.roadDistance-16)/(140-16)))))))<1e-12);}});
test('road-edge fade validates its range and leaves road-free ecology unchanged',()=>{assert.throws(()=>createMountainEcologyPlan({...args,roadEdgeFadeDistance:16}),RangeError);assert.throws(()=>createMountainEcologyPlan({...args,roadEdgeMinimumDensity:1.1}),RangeError);const p=createMountainEcologyPlan({...args,roads:[],seed:27});for(const item of [...p.conifers,...p.broadleaf,...p.scrub])assert.equal(item.roadEdgeSuitability,1);});
