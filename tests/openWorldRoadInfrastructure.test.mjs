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
