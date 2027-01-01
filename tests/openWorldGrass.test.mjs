import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldGrassPlan} from '../src/openWorldGrass.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';

const roads=[{x:0,z:0,length:260,width:9.2,yaw:0},{x:100,z:120,length:220,width:8.5,yaw:Math.PI/2}];
const districts=[{x:185,z:190,radius:36}];

test('roadside meadow placement is deterministic and respects the requested cap',()=>{
 const options={roads,districts,seed:14,maxCount:120};
 const a=createOpenWorldGrassPlan(options),b=createOpenWorldGrassPlan(options);
 assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=120);
});

test('grass stays clear of roads and destination districts',()=>{
 const plan=createOpenWorldGrassPlan({roads,districts,seed:21,maxCount:200});
 for(const tuft of plan.grass){
  for(const road of roads)assert.ok(distanceToRoadEnvelope(tuft.x,tuft.z,road)>=1.25-1e-8);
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

test('slope sampling rejects steep terrain and retains gentle terrain',()=>{
 const flat=()=>0;
 const steep=(x)=>x*.95;
 const options={roads:[roads[0]],districts:[],seed:42,maxCount:400};
 const gentle=createOpenWorldGrassPlan({...options,terrainHeightAt:flat});
 const hillside=createOpenWorldGrassPlan({...options,terrainHeightAt:steep});
 assert.ok(gentle.count>0);
 assert.equal(hillside.count,0);
});

test('terrain samples must be finite and callback validation is strict',()=>{
 const plan=createOpenWorldGrassPlan({roads:[roads[0]],districts:[],terrainHeightAt:()=>NaN,maxCount:100});
 assert.equal(plan.count,0);
 assert.throws(()=>createOpenWorldGrassPlan({terrainHeightAt:1}),RangeError);
 assert.throws(()=>createOpenWorldGrassPlan({maxSlope:2.1}),RangeError);
});

test('empty and invalid requests behave safely',()=>{
 assert.deepEqual(createOpenWorldGrassPlan({roads:[],maxCount:0}),{grass:[],count:0});
 assert.throws(()=>createOpenWorldGrassPlan({roads:null}),TypeError);
 assert.throws(()=>createOpenWorldGrassPlan({maxCount:8001}),RangeError);
 assert.throws(()=>createOpenWorldGrassPlan({extent:20}),RangeError);
});


test('grass tufts carry finite normalized terrain normals',()=>{
 const plan=createOpenWorldGrassPlan({roads:[roads[0]],districts:[],seed:71,maxCount:180,terrainHeightAt:(x,z)=>.06*x-.025*z});
 assert.ok(plan.count>0);
 for(const tuft of plan.grass){assert.ok([tuft.normalX,tuft.normalY,tuft.normalZ].every(Number.isFinite));assert.ok(Math.abs(Math.hypot(tuft.normalX,tuft.normalY,tuft.normalZ)-1)<1e-12);assert.ok(tuft.normalY>0);}
});

test('grass surface normals tilt opposite the planar terrain gradient',()=>{
 const plan=createOpenWorldGrassPlan({roads:[roads[0]],districts:[],seed:72,maxCount:180,terrainHeightAt:(x,z)=>.12*x-.07*z});
 assert.ok(plan.count>0);
 const first=plan.grass[0];assert.ok(first.normalX<-.1);assert.ok(first.normalZ>.05);
});
