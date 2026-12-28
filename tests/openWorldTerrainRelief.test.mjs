import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpenWorldTerrainReliefPlan } from '../src/openWorldTerrainRelief.js';
import { distanceToRoadEnvelope } from '../src/openWorldRoadSafety.js';

test('terrain relief creates a bounded indexed landscape mesh',()=>{
 const plan=createOpenWorldTerrainReliefPlan({extent:100,segments:16});
 assert.equal(plan.vertexCount,289);assert.equal(plan.triangleCount,512);
 assert.equal(plan.positions.length,plan.vertexCount*3);assert.equal(plan.indices.length,plan.triangleCount*3);
 assert.ok(plan.positions.every(Number.isFinite));
});

test('terrain stays flat inside the road clearance corridor',()=>{
 const plan=createOpenWorldTerrainReliefPlan({roads:[{x:0,z:0,width:10,length:160,yaw:0}],extent:100,segments:40,roadClearance:20});
 const road={x:0,z:0,width:10,length:160,yaw:0};
 for(let i=0;i<plan.positions.length;i+=3){const x=plan.positions[i],y=plan.positions[i+1],z=plan.positions[i+2];if(distanceToRoadEnvelope(x,z,road)<=20)assert.equal(y,-.13);}
});

test('terrain relief is deterministic and respects maximum height',()=>{
 const options={extent:120,segments:24,seed:8,maxRelief:9};
 const a=createOpenWorldTerrainReliefPlan(options),b=createOpenWorldTerrainReliefPlan(options);
 assert.deepEqual(a.positions,b.positions);
 for(let i=1;i<a.positions.length;i+=3)assert.ok(a.positions[i]>=-.13&&a.positions[i]<=8.87);
});

test('invalid terrain settings are rejected',()=>{
 assert.throws(()=>createOpenWorldTerrainReliefPlan({segments:2}),RangeError);
 assert.throws(()=>createOpenWorldTerrainReliefPlan({extent:0}),RangeError);
});
