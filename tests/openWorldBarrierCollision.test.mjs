import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldBarrierColliders} from '../src/openWorldBarrierCollision.js';
import {createRoadBarrierPlan} from '../src/openWorldRoadInfrastructure.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('barrier segments become oriented collision capsules',()=>{
 const result=createOpenWorldBarrierColliders([{x:10,z:20,yaw:0,length:12},{x:-4,z:8,yaw:Math.PI/2,length:8}]);
 assert.equal(result.segments.length,2);
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[10,14,10,26]);
 assert.equal(result.segments[0].kind,'road-safety-barrier');
});
test('generated visual barrier plan and collider counts stay aligned and bounded',()=>{
 const roads=[{x:0,z:0,yaw:0,length:48,width:10}];
 const plan=createRoadBarrierPlan(roads,{maxSegments:20,segmentLength:12,offset:1.8});
 const result=createOpenWorldBarrierColliders(plan,{maxSegments:20});
 assert.equal(result.segments.length,plan.length);
 assert.ok(result.segments.length<=20);
});
test('invalid plans and limits are rejected while malformed records fail closed',()=>{
 assert.throws(()=>createOpenWorldBarrierColliders(null),TypeError);
 assert.throws(()=>createOpenWorldBarrierColliders([],{radius:0}),RangeError);
 assert.equal(createOpenWorldBarrierColliders([{x:NaN,z:0,yaw:0,length:10}]).segments.length,0);
});
test('barrier colliders reset and are merged only into open-world physics',()=>{
 assert.match(main,/const barrierPlan=createRoadBarrierPlan\(trackData\.roads,barrierOptions\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_BARRIER_COLLIDERS=createOpenWorldBarrierColliders\(barrierPlan\)/);
 assert.match(main,/roads:trackData\.roads,plan:barrierPlan/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_BARRIER_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_BARRIER_COLLIDERS\.segments/);
});
