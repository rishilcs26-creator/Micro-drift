import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpenWorldArchitecturePlan } from '../src/openWorldArchitecture.js';
const roads=[{x:0,z:0,length:180,width:9.2,yaw:Math.PI/2},{x:0,z:110,length:140,width:9.2,yaw:0}];
const districts=[{id:'depot',kind:'garage',x:130,z:40},{id:'tower',kind:'tower',x:-130,z:40},{id:'garden',kind:'garden',x:130,z:-130},{id:'stunt',kind:'stunt',x:-130,z:-130}];
const radius=b=>Math.hypot(b.width+2,b.depth+3.5)*.5;
test('architecture plan is deterministic and uses full-size building dimensions',()=>{
 const a=createOpenWorldArchitecturePlan({roads,districts,seed:9}),b=createOpenWorldArchitecturePlan({roads,districts,seed:9});
 assert.deepEqual(a,b);assert.ok(a.buildings.length>=8);
 assert.ok(a.buildings.every(item=>item.width>=13&&item.height>=7&&item.depth>=16));
});
test('building footprints maintain clearance for their actual enlarged dimensions',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:9});
 assert.ok(plan.buildings.every(item=>item.clearance>=radius(item)+7));
});
test('building footprints remain separated across district boundaries',()=>{
 const plan=createOpenWorldArchitecturePlan({roads,districts,seed:9});
 for(let i=0;i<plan.buildings.length;i++)for(let j=i+1;j<plan.buildings.length;j++){
  const a=plan.buildings[i],b=plan.buildings[j];
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=radius(a)+radius(b)+5);
 }
});
test('invalid plan inputs and road descriptors are rejected',()=>{
 assert.throws(()=>createOpenWorldArchitecturePlan({roads:null,districts}),TypeError);
 assert.throws(()=>createOpenWorldArchitecturePlan({roads,districts,seed:1.5}),TypeError);
 assert.throws(()=>createOpenWorldArchitecturePlan({roads:[{x:0,z:0}],districts}),TypeError);
});
