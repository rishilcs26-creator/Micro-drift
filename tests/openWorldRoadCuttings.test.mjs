import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpenWorldRoadCuttingPlan } from '../src/openWorldRoadCuttings.js';

const roads=[{x:0,z:0,yaw:0,length:120,width:9.2},{x:240,z:20,yaw:Math.PI/2,length:80,width:9.2}];

test('creates two tapered banks beside each selected full-scale road',()=>{
 const plan=createOpenWorldRoadCuttingPlan(roads,{maxRoads:2,segmentsPerRoad:10});
 assert.equal(plan.roadCount,2);
 assert.equal(plan.banks.length,4);
 assert.equal(plan.vertexCount,4*11*3);
 assert.equal(plan.triangleCount,4*10*4);
 assert.ok(plan.positions.every(Number.isFinite));
 assert.ok(plan.indices.every(index=>index>=0&&index<plan.vertexCount));
});

test('keeps the road corridor clear and banks outside each road edge',()=>{
 const plan=createOpenWorldRoadCuttingPlan([roads[0]],{segmentsPerRoad:4,innerOffset:7});
 for(let i=0;i<plan.positions.length;i+=3){
  const x=plan.positions[i],z=plan.positions[i+2];
  assert.ok(Math.abs(x)>=roads[0].width/2+7-1e-6);
  assert.ok(Math.abs(z)<=roads[0].length/2+1e-6);
 }
});

test('is deterministic for identical road and seed inputs',()=>{
 assert.deepEqual(createOpenWorldRoadCuttingPlan(roads,{seed:9}),createOpenWorldRoadCuttingPlan(roads,{seed:9}));
 assert.notDeepEqual(createOpenWorldRoadCuttingPlan(roads,{seed:9}).positions,createOpenWorldRoadCuttingPlan(roads,{seed:10}).positions);
});

test('rejects invalid settings and ignores short or malformed roads',()=>{
 assert.throws(()=>createOpenWorldRoadCuttingPlan(roads,{outerOffset:3}),/invalid/);
 const plan=createOpenWorldRoadCuttingPlan([{x:0,z:0,yaw:0,length:12,width:9},null],{minLength:54});
 assert.equal(plan.roadCount,0);
 assert.equal(plan.vertexCount,0);
});

test('cut-bank base vertices conform to the authoritative terrain sampler',()=>{
 const plan=createOpenWorldRoadCuttingPlan([roads[0]],{segmentsPerRoad:4,maxHeight:0,heightAt:(x,z)=>x*.1+z*.05,baseOffset:0});
 for(let i=0;i<plan.positions.length;i+=3){
  const x=plan.positions[i],y=plan.positions[i+1],z=plan.positions[i+2];
  assert.ok(Math.abs(y-(x*.1+z*.05))<1e-6);
 }
});
test('terrain sampler failures and non-finite heights fall back safely',()=>{
 const plan=createOpenWorldRoadCuttingPlan([roads[0]],{segmentsPerRoad:2,heightAt:()=>NaN});
 assert.ok(plan.positions.every(Number.isFinite));
 assert.throws(()=>createOpenWorldRoadCuttingPlan(roads,{heightAt:null}),/invalid/);
});
