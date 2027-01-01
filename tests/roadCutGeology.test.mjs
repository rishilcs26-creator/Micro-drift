import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoadCutGeologyPlan } from '../src/roadCutGeology.js';
const roads=[{x:0,z:0,yaw:0,length:120,width:9.2},{x:240,z:20,yaw:Math.PI/2,length:80,width:9.2}];

test('builds layered geology on both sides of selected long roads',()=>{
 const plan=createRoadCutGeologyPlan(roads,{maxRoads:2,segmentsPerRoad:12,layers:3});
 assert.equal(plan.roadCount,2);
 assert.equal(plan.bands.length,12);
 assert.equal(plan.vertexCount,12*13*2);
 assert.equal(plan.triangleCount,12*12*2);
 assert.ok(plan.positions.every(Number.isFinite));
 assert.ok(plan.indices.every(index=>index>=0&&index<plan.vertexCount));
});

test('keeps every rock seam outside the road and shoulder clearance',()=>{
 const plan=createRoadCutGeologyPlan([roads[0]],{innerOffset:18,outerOffset:27});
 for(let i=0;i<plan.positions.length;i+=3){
  assert.ok(Math.abs(plan.positions[i])>=roads[0].width/2+18-1e-6);
  assert.ok(Math.abs(plan.positions[i+2])<=roads[0].length/2+1e-6);
 }
});

test('produces repeatable seeded strata and changes with seed',()=>{
 const a=createRoadCutGeologyPlan(roads,{seed:12}),b=createRoadCutGeologyPlan(roads,{seed:12}),c=createRoadCutGeologyPlan(roads,{seed:13});
 assert.deepEqual(a,b);
 assert.notDeepEqual(a.positions,c.positions);
});

test('rejects invalid geological settings and skips short roads',()=>{
 assert.throws(()=>createRoadCutGeologyPlan(roads,{layers:0}),/invalid/);
 assert.throws(()=>createRoadCutGeologyPlan(roads,{outerOffset:10}),/invalid/);
 const empty=createRoadCutGeologyPlan([{...roads[0],length:20}],{minLength:62});
 assert.equal(empty.roadCount,0);
 assert.equal(empty.vertexCount,0);
});

test('rock seams follow the same terrain sampler at every vertex',()=>{
 const flat=createRoadCutGeologyPlan([roads[0]],{segmentsPerRoad:4,layers:2,seed:7,heightAt:()=>0});
 const slope=createRoadCutGeologyPlan([roads[0]],{segmentsPerRoad:4,layers:2,seed:7,heightAt:(x,z)=>x*.12+z*.035});
 assert.equal(slope.validSamples,slope.vertexCount);
 assert.equal(slope.invalidSamples,0);
 assert.equal(slope.positions.length,flat.positions.length);
 for(let i=0;i<slope.positions.length;i+=3){
  assert.equal(slope.positions[i],flat.positions[i]);
  assert.equal(slope.positions[i+2],flat.positions[i+2]);
  const expected=slope.positions[i]*.12+slope.positions[i+2]*.035;
  assert.ok(Math.abs((slope.positions[i+1]-flat.positions[i+1])-expected)<1e-5);
 }
 assert.ok(slope.maxHeight>slope.minHeight);
});
test('invalid terrain samples use a finite fallback and are counted',()=>{
 const plan=createRoadCutGeologyPlan([roads[0]],{segmentsPerRoad:3,layers:2,heightAt:()=>NaN,fallbackHeight:14});
 assert.equal(plan.validSamples,0);
 assert.equal(plan.invalidSamples,plan.vertexCount);
 assert.ok(plan.positions.every(Number.isFinite));
 assert.ok(plan.minHeight>13);
 assert.throws(()=>createRoadCutGeologyPlan(roads,{heightAt:null}),/invalid/);
 assert.throws(()=>createRoadCutGeologyPlan(roads,{baseOffset:Infinity}),/invalid/);
});

import { sampleRoadCutBankProfile } from '../src/openWorldRoadCuttings.js';
test('rock strata use the exact shared bank surface profile plus bounded seam relief',()=>{
 const road=roads[0],seed=7,baseOffset=-.115,seamRelief=.055,segmentsPerRoad=4;
 const plan=createRoadCutGeologyPlan([road],{segmentsPerRoad,layers:2,seed,heightAt:()=>3,baseOffset,seamRelief});
 for(const band of plan.bands)for(let station=0;station<=segmentsPerRoad;station++)for(let edge=0;edge<2;edge++){
  const vertex=band.vertexStart+station*2+edge,t=station/segmentsPerRoad;
  const layer=band.layer,centre=.14+(layer+.5)*(.72/2),bandWidth=Math.min(.62,(27-18)*.12);
  const fraction=clampForTest(centre+(edge===0?-1:1)*bandWidth/(2*(27-18)),0,1);
  const offset=18+(27-18)*fraction;
  const profile=sampleRoadCutBankProfile({road,roadIndex:0,t,offset,seed,maxHeight:5.2});
  const seam=seamRelief*Math.sin(t*road.length*.19+layer*1.7+seed);
  assert.ok(Math.abs(plan.positions[vertex*3+1]-(3+baseOffset+profile.height+seam))<1e-9);
 }
});
function clampForTest(value,min,max){return Math.max(min,Math.min(max,value));}
test('bank profile configuration is validated against the actual cut-bank dimensions',()=>{
 assert.throws(()=>createRoadCutGeologyPlan(roads,{bankCrestOffset:20,bankOuterOffset:19}),/invalid/);
 assert.throws(()=>createRoadCutGeologyPlan(roads,{seamRelief:-1}),/invalid/);
});
