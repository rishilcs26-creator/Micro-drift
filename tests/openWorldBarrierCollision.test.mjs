import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldBarrierColliders} from '../src/openWorldBarrierCollision.js';
import {createRoadBarrierPlan} from '../src/openWorldRoadInfrastructure.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('road barrier plans become oriented collision capsules',()=>{
 const result=createOpenWorldBarrierColliders([{x:10,z:20,yaw:0,length:12},{x:-4,z:8,yaw:Math.PI/2,length:8}]);
 assert.equal(result.segments.length,2);
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[10,14,10,26]);
 assert.equal(result.segments[0].kind,'road-safety-barrier');
});
test('barrier colliders match the exact generated visual barrier plan',()=>{
 const plan=createRoadBarrierPlan([{x:0,z:0,yaw:0,length:48,width:10}],{maxSegments:20,segmentLength:12,offset:1.8});
 assert.equal(createOpenWorldBarrierColliders(plan).segments.length,plan.length);
 assert.ok(plan.length>0);
});
test('invalid barrier plans and dimensions are rejected and malformed entries skipped',()=>{
 assert.throws(()=>createOpenWorldBarrierColliders(null),TypeError);
 assert.throws(()=>createOpenWorldBarrierColliders([],{radius:0}),RangeError);
 assert.equal(createOpenWorldBarrierColliders([{x:NaN,z:0,yaw:0,length:10}]).segments.length,0);
});
test('barrier colliders join open-world-only physics and reset on map rebuild',()=>{
 assert.match(main,/OPEN_WORLD_BARRIER_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/createOpenWorldBarrierColliders\(barrierPlan\)/);
 assert.match(main,/\.\.\.OPEN_WORLD_BARRIER_COLLIDERS\.segments/);
});
