import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoadDrainagePlan } from '../src/openWorldRoadDrainage.js';
const roads=Array.from({length:6},(_,i)=>({x:i*160,z:0,yaw:i*.2,length:120-i*4,width:9.2}));

test('places a bounded set of culverts in full-scale roadside banks',()=>{
 const plan=createRoadDrainagePlan(roads,{maxCulverts:4,seed:1});
 assert.equal(plan.count,4);
 assert.equal(plan.culverts.length,4);
 assert.ok(plan.culverts.every(c=>c.pipeRadius===.82&&c.pipeLength===18));
});

test('keeps culvert centres beyond the road edge and inside the bank band',()=>{
 const plan=createRoadDrainagePlan([roads[0]],{maxCulverts:1,bankInnerOffset:7,bankOuterOffset:27});
 const c=plan.culverts[0],road=roads[0];
 const lateral=(c.x-road.x)*Math.cos(road.yaw)-(c.z-road.z)*Math.sin(road.yaw);
 assert.ok(Math.abs(lateral)>=road.width/2+7);
 assert.ok(Math.abs(lateral)<=road.width/2+27);
});

test('uses deterministic side placement for a given seed',()=>{
 assert.deepEqual(createRoadDrainagePlan(roads,{seed:3}),createRoadDrainagePlan(roads,{seed:3}));
 assert.notDeepEqual(createRoadDrainagePlan(roads,{seed:3}),createRoadDrainagePlan(roads,{seed:4}));
});

test('rejects invalid settings and skips short or malformed roads',()=>{
 assert.throws(()=>createRoadDrainagePlan(roads,{pipeRadius:0}),/invalid/);
 assert.throws(()=>createRoadDrainagePlan(roads,{bankOuterOffset:3}),/invalid/);
 const empty=createRoadDrainagePlan([{x:0,z:0,yaw:0,length:10,width:9}],{minLength:68});
 assert.equal(empty.count,0);
});

test('culvert elevations follow the authoritative terrain height sampler',()=>{
 const plan=createRoadDrainagePlan([roads[0]],{maxCulverts:1,heightAt:(x,z)=>x*.1+z*.05,baseOffset:0});
 const c=plan.culverts[0];
 assert.ok(Math.abs(c.y-(c.x*.1+c.z*.05))<1e-6);
});
test('invalid sampler is rejected and non-finite terrain falls back safely',()=>{
 assert.throws(()=>createRoadDrainagePlan(roads,{heightAt:null}),/invalid/);
 const plan=createRoadDrainagePlan([roads[0]],{heightAt:()=>NaN});
 assert.ok(Number.isFinite(plan.culverts[0].y));
});
