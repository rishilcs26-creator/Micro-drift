import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldGrassPlan} from '../src/openWorldGrass.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';

const roads=[{x:0,z:0,length:260,width:9.2,yaw:0},{x:100,z:120,length:220,width:8.5,yaw:Math.PI/2}];
const districts=[{x:185,z:190,radius:36}];

test('roadside grass placement is deterministic and respects the requested cap',()=>{
 const a=createOpenWorldGrassPlan({roads,districts,seed:14,maxCount:120});
 const b=createOpenWorldGrassPlan({roads,districts,seed:14,maxCount:120});
 assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=120);
});

test('grass stays clear of roads and destination districts',()=>{
 const plan=createOpenWorldGrassPlan({roads,districts,seed:21,maxCount:200});
 for(const tuft of plan.grass){
  for(const road of roads){
   assert.ok(distanceToRoadEnvelope(tuft.x,tuft.z,road)>=1.25-1e-8);
  }
  assert.ok(Math.hypot(tuft.x-districts[0].x,tuft.z-districts[0].z)>=44-1e-8);
 }
});

test('grass positions are bounded, spaced and use finite transforms',()=>{
 const plan=createOpenWorldGrassPlan({roads,districts,seed:5,maxCount:160});
 for(let i=0;i<plan.grass.length;i++){
  const tuft=plan.grass[i];
  assert.ok(Math.abs(tuft.x)<=540&&Math.abs(tuft.z)<=540);
  assert.ok(tuft.scale>=.72&&tuft.scale<=1.44);
  assert.ok(Number.isFinite(tuft.rotation));
  for(let j=0;j<i;j++)assert.ok(Math.hypot(tuft.x-plan.grass[j].x,tuft.z-plan.grass[j].z)>=2.4-1e-8);
 }
});

test('empty and invalid requests behave safely',()=>{
 assert.deepEqual(createOpenWorldGrassPlan({roads:[],maxCount:0}),{grass:[],count:0});
 assert.throws(()=>createOpenWorldGrassPlan({roads:null}),TypeError);
 assert.throws(()=>createOpenWorldGrassPlan({maxCount:1601}),RangeError);
 assert.throws(()=>createOpenWorldGrassPlan({extent:20}),RangeError);
});
