import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldShrubPlan} from '../src/openWorldShrubs.js';

const grass=Array.from({length:260},(_,i)=>({x:(i%20)*5-48,z:Math.floor(i/20)*7+70,scale:1,rotation:0,variant:i%3}));

test('destination shrubs are deterministic and respect the count cap',()=>{
 const a=createOpenWorldShrubPlan({grass,seed:31,destinationId:'watch',maxCount:72});
 const b=createOpenWorldShrubPlan({grass,seed:31,destinationId:'watch',maxCount:72});
 assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=72);
});

test('shrubs inherit valid grass positions and maintain spacing',()=>{
 const plan=createOpenWorldShrubPlan({grass,seed:8,minSpacing:8.5,maxCount:100});
 for(let i=0;i<plan.shrubs.length;i++){
  const s=plan.shrubs[i];
  assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.z));
  assert.ok(s.scale>=.9&&s.scale<=2.15);
  assert.ok(Number.isFinite(s.rotation)&&[0,1,2].includes(s.variant));
  for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-plan.shrubs[j].x,s.z-plan.shrubs[j].z)>=8.5-1e-8);
 }
});

test('destination palettes differ and unknown destinations safely fall back',()=>{
 const a=createOpenWorldShrubPlan({grass,destinationId:'watch'});
 const b=createOpenWorldShrubPlan({grass,destinationId:'pencil'});
 const fallback=createOpenWorldShrubPlan({grass,destinationId:'unknown'});
 assert.notEqual(a.shrubs[0]?.color,b.shrubs[0]?.color);
 assert.deepEqual(fallback.shrubs.map(s=>s.color),createOpenWorldShrubPlan({grass,destinationId:'desk'}).shrubs.map(s=>s.color));
});

test('empty and invalid requests are handled safely',()=>{
 assert.deepEqual(createOpenWorldShrubPlan({grass:[],maxCount:0}),{shrubs:[],count:0});
 assert.throws(()=>createOpenWorldShrubPlan({grass:null}),TypeError);
 assert.throws(()=>createOpenWorldShrubPlan({maxCount:1201}),RangeError);
 assert.throws(()=>createOpenWorldShrubPlan({minSpacing:2}),RangeError);
});

test('shrubs inherit normalized local terrain normals from their source grass tufts',()=>{
 const graded=grass.map((tuft,i)=>({...tuft,normalX:-.12,normalY:.98,normalZ:.08}));
 const plan=createOpenWorldShrubPlan({grass:graded,seed:31,maxCount:72});
 assert.ok(plan.count>0);
 for(const shrub of plan.shrubs){
  assert.ok(Math.abs(Math.hypot(shrub.normalX,shrub.normalY,shrub.normalZ)-1)<1e-12);
  assert.ok(shrub.normalX<0&&shrub.normalY>0&&shrub.normalZ>0);
 }
});
test('shrubs use upright finite normals when legacy grass lacks terrain normals',()=>{
 const plan=createOpenWorldShrubPlan({grass,seed:31,maxCount:72});
 assert.ok(plan.count>0);
 for(const shrub of plan.shrubs)assert.deepEqual([shrub.normalX,shrub.normalY,shrub.normalZ],[0,1,0]);
});
