import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldWildflowerPlan} from '../src/openWorldWildflowers.js';

const grass=Array.from({length:180},(_,i)=>({x:(i%18)*7-60,z:Math.floor(i/18)*8-40,scale:1,rotation:i*.17,variant:i%3}));

test('wildflower pockets are deterministic and capped',()=>{
 const a=createOpenWorldWildflowerPlan({grass,destinationId:'pencil',maxCount:60});
 const b=createOpenWorldWildflowerPlan({grass,destinationId:'pencil',maxCount:60});
 assert.deepEqual(a,b);assert.equal(a.count,60);
});

test('destination palettes vary while every flower has finite transforms',()=>{
 const coast=createOpenWorldWildflowerPlan({grass,destinationId:'pencil'});
 const highland=createOpenWorldWildflowerPlan({grass,destinationId:'watch'});
 assert.notDeepEqual(coast.flowers[0].palette,highland.flowers[0].palette);
 assert.ok(coast.flowers.every(f=>Number.isFinite(f.x)&&Number.isFinite(f.z)&&f.scale>=.62&&f.scale<=1.1&&Number.isFinite(f.lean)));
});

test('flower pockets preserve minimum spacing and do not invent positions',()=>{
 const plan=createOpenWorldWildflowerPlan({grass,destinationId:'domino',maxCount:100,minSpacing:6});
 for(let i=0;i<plan.flowers.length;i++){
  const f=plan.flowers[i];
  assert.ok(grass.some(g=>g.x===f.x&&g.z===f.z));
  for(let j=0;j<i;j++)assert.ok(Math.hypot(f.x-plan.flowers[j].x,f.z-plan.flowers[j].z)>=6-1e-8);
 }
});

test('empty candidates and invalid limits are handled safely',()=>{
 assert.deepEqual(createOpenWorldWildflowerPlan({grass:[],maxCount:0}),{flowers:[],count:0});
 assert.throws(()=>createOpenWorldWildflowerPlan({grass:null}),TypeError);
 assert.throws(()=>createOpenWorldWildflowerPlan({maxCount:1201}),RangeError);
 assert.throws(()=>createOpenWorldWildflowerPlan({minSpacing:1}),RangeError);
});
