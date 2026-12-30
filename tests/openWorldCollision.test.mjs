import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldObstacleColliders} from '../src/openWorldCollision.js';
import {createContinuousMountainBeltPlan,sampleContinuousMountainBeltHeight} from '../src/openWorldMountainBelt.js';
test('tree trunks and boulders become solid circular collision footprints',()=>{
 const c=createOpenWorldObstacleColliders({trees:[{x:2,z:3,scale:2}],rocks:[{x:8,z:9,scaleX:3,scaleZ:4}]});
 assert.ok(c.circles.some(v=>v.kind==='tree'&&v.x===2&&v.radius===1.16));
 assert.ok(c.circles.some(v=>v.kind==='rock'&&v.x===8&&v.radius===3.28));
});
test('buildings become four rotated footprint walls',()=>{
 const c=createOpenWorldObstacleColliders({buildings:[{x:10,z:20,yaw:Math.PI/4,width:20,depth:12}]});
 assert.equal(c.segments.filter(s=>s.radius===.42).length,4);
 assert.ok(c.segments.every(s=>[s.x1,s.z1,s.x2,s.z2].every(Number.isFinite)));
});
test('mountain belt is traversed by sampled terrain height rather than invisible boundary walls',()=>{
 const plan=createContinuousMountainBeltPlan({peaks:[{x:2200,z:0,height:280,width:280}],innerRadius:1350,outerRadius:3650,angularSegments:96,radialSegments:12});
 assert.equal(sampleContinuousMountainBeltHeight(1000,0,plan),0);
 assert.equal(sampleContinuousMountainBeltHeight(4000,0,plan),0);
 assert.ok(sampleContinuousMountainBeltHeight(2200,0,plan)>100);
 assert.ok(Number.isFinite(sampleContinuousMountainBeltHeight(0,2200,plan)));
 const c=createOpenWorldObstacleColliders();
 assert.equal(c.segments.length,0);
});
test('invalid obstacle inputs are rejected',()=>{
 assert.throws(()=>createOpenWorldObstacleColliders({trees:{}}),TypeError);
});
