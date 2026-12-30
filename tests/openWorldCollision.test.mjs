import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldObstacleColliders} from '../src/openWorldCollision.js';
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
 const c=createOpenWorldObstacleColliders({roads:[road],mountainSegments:192});
 assert.ok(c.segments.length<384);
 assert.equal(c.segments.filter(s=>Math.min(Math.hypot(s.x1,s.z1),Math.hypot(s.x2,s.z2))>3600).length,192);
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
