import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldObstacleColliders} from '../src/openWorldCollision.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';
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
test('mountain belt has continuous inner and outer collision boundaries',()=>{
 const c=createOpenWorldObstacleColliders({mountainSegments:64});
 assert.equal(c.segments.length,128);
 assert.ok(c.segments.some(s=>Math.max(Math.hypot(s.x1,s.z1),Math.hypot(s.x2,s.z2))>3600));
 assert.ok(c.segments.some(s=>Math.min(Math.hypot(s.x1,s.z1),Math.hypot(s.x2,s.z2))<1400));
});
test('inner mountain belt opens gates where radial roads cross it',()=>{
 const road={x:0,z:1350,length:260,width:10,yaw:0};
 const c=createOpenWorldObstacleColliders({roads:[road],mountainSegments:384,mountainGateClearance:64});
 assert.ok(c.segments.length<768);
 assert.equal(c.segments.filter(s=>Math.min(Math.hypot(s.x1,s.z1),Math.hypot(s.x2,s.z2))>3600).length,384);
 for(const segment of c.segments.filter(s=>Math.max(Math.hypot(s.x1,s.z1),Math.hypot(s.x2,s.z2))<1400)){
  const mx=(segment.x1+segment.x2)*.5,mz=(segment.z1+segment.z2)*.5;
  assert.ok(distanceToRoadEnvelope(mx,mz,road)>=64,'remaining inner boundary must sit beyond the road corridor');
 }
});
test('ridge collision footprints yield to road corridors',()=>{
 const ridge={angle:Math.PI/2,radius:1200,width:60};
 const road={x:0,z:1200,length:220,width:10,yaw:0};
 const c=createOpenWorldObstacleColliders({ridges:[ridge],roads:[road],mountainSegments:192});
 assert.ok(!c.circles.some(v=>v.kind==='mountain-ridge'));
});
test('invalid obstacle inputs are rejected',()=>{
 assert.throws(()=>createOpenWorldObstacleColliders({trees:{}}),TypeError);
 assert.throws(()=>createOpenWorldObstacleColliders({mountainInnerRadius:400}),RangeError);
});

test('tree and rock collider footprints are rejected inside road safety envelopes',()=>{
 const road={x:0,z:0,length:240,width:12,yaw:0};
 const c=createOpenWorldObstacleColliders({
  roads:[road],
  trees:[{x:0,z:40,scale:2},{x:30,z:180,scale:1}],
  rocks:[{x:0,z:-55,scaleX:4,scaleZ:5},{x:35,z:-180,scaleX:3,scaleZ:3}],
  mountainInnerRadius:1350,mountainOuterRadius:3650,mountainSegments:48
 });
 assert.ok(!c.circles.some(v=>v.kind==='tree'&&v.z===40));
 assert.ok(!c.circles.some(v=>v.kind==='rock'&&v.z===-55));
 assert.ok(c.circles.some(v=>v.kind==='tree'&&v.z===180));
 assert.ok(c.circles.some(v=>v.kind==='rock'&&v.z===-180));
});

test('building collision envelope covers visible plinth and forward canopy overhangs',()=>{
 const c=createOpenWorldObstacleColliders({buildings:[{x:0,z:0,yaw:0,width:20,depth:12}]});
 const walls=c.segments.filter(s=>s.radius===.42);
 assert.equal(walls.length,4);
 const xs=walls.flatMap(s=>[s.x1,s.x2]),zs=walls.flatMap(s=>[s.z1,s.z2]);
 assert.ok(Math.max(...xs)>=11&&Math.min(...xs)<=-11);
 assert.ok(Math.max(...zs)>=8.49&&Math.min(...zs)<=-6.99);
});

test('rejects unsafe mountain gate clearance values',()=>{
 assert.throws(()=>createOpenWorldObstacleColliders({mountainGateClearance:-1}),RangeError);
 assert.throws(()=>createOpenWorldObstacleColliders({mountainGateClearance:181}),RangeError);
});
