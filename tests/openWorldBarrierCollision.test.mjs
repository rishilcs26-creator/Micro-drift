import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldBarrierColliders} from '../src/openWorldBarrierCollision.js';
import {createRoadBarrierPlan} from '../src/openWorldRoadInfrastructure.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('road barrier plans become oriented collision capsules',()=>{
 const result=createOpenWorldBarrierColliders([{x:10,z:20,yaw:0,length:12},{x:-4,z:8,yaw:Math.PI/2,length:8}]);
 assert.equal(result.segments.length,2);assert.equal(result.circles.length,0);
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[10,14,10,26]);
 assert.ok(Math.abs(result.segments[1].x1+8)<1e-9);assert.ok(Math.abs(result.segments[1].x2)<1e-9);
 assert.equal(result.segments[0].kind,'road-safety-barrier');
});
test('generated barrier colliders preserve the visual barrier plan count',()=>{
 const plan=createRoadBarrierPlan([{x:0,z:0,yaw:0,length:48,width:10}],{maxSegments:20,segmentLength:12,offset:1.8});
 const colliders=createOpenWorldBarrierColliders(plan);
 assert.equal(colliders.segments.length,plan.length);assert.ok(plan.length>0);
});
test('malformed barrier inputs are rejected or safely skipped',()=>{
 assert.throws(()=>createOpenWorldBarrierColliders(null),TypeError);
 assert.throws(()=>createOpenWorldBarrierColliders([],{radius:0}),RangeError);
 const result=createOpenWorldBarrierColliders([{x:NaN,z:0,yaw:0,length:10},{x:0,z:0,yaw:0,length:-1}]);
 assert.equal(result.segments.length,0);
});
test('open-world barrier colliders are wired into the vehicle physics handoff and reset per map',()=>{
 assert.match(main,/createOpenWorldBarrierColliders\(roadBarrierPlan\)/);
 assert.ok(main.includes("colliders:activeGameMode==='openWorld'?{segments:OPEN_WORLD_BARRIER_COLLIDERS.segments,circles:[...OPEN_WORLD_BARRIER_COLLIDERS.circles,...OPEN_WORLD_BRIDGE_COLLIDERS.circles]}:TRACK_COLLIDERS"));
 assert.match(main,/OPEN_WORLD_BARRIER_COLLIDERS=Object\.freeze\(\{segments:Object\.freeze\(\[\]\),circles:Object\.freeze\(\[\]\)\}\);/);
 assert.match(html,/build-478-open-world-road-barrier-collision-1/);
});
