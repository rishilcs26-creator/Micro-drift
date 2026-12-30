import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoadBarrierPlan } from '../src/openWorldRoadInfrastructure.js';
const roads=[{x:0,z:0,yaw:0,length:96,width:9.2},{x:120,z:20,yaw:Math.PI/2,length:60,width:9.2}];
test('barrier plan is deterministic and stays beyond the road edge',()=>{
 const a=createRoadBarrierPlan(roads),b=createRoadBarrierPlan(roads);
 assert.deepEqual(a,b);assert.ok(a.length>0);
 for(const item of a)assert.ok(item.roadClearance>=.5&&item.length>0);
});
test('barrier count and dimensions remain bounded',()=>{
 const plan=createRoadBarrierPlan(roads,{maxSegments:7,segmentLength:10});
 assert.equal(plan.length,7);
});
test('short roads are skipped and invalid dimensions rejected',()=>{
 assert.equal(createRoadBarrierPlan([{...roads[0],length:10}]).length,0);
 assert.throws(()=>createRoadBarrierPlan(roads,{maxSegments:601}),RangeError);
 assert.throws(()=>createRoadBarrierPlan(null),TypeError);
});

import { buildRoadBarriers } from '../src/openWorldRoadInfrastructure.js';

test('barrier renderer reuses the exact precomputed plan supplied by collision generation',()=>{
 const plan=createRoadBarrierPlan(roads,{maxSegments:3,segmentLength:10,offset:2});
 const boxes=[];
 const count=buildRoadBarriers({roads:[],plan,addBox:(...args)=>boxes.push(args),mat:(...args)=>({args})});
 assert.equal(count,plan.length);
 assert.ok(boxes.length>plan.length);
 assert.equal(boxes[0][3].args[0],0x242a2e);
 assert.equal(boxes[0][4],plan[0].x);
 assert.equal(boxes[0][6],plan[0].z);
});
