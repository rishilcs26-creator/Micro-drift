import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSceneryColliders} from '../src/openWorldSceneryCollision.js';

test('tree trunks become scaled circular collision proxies',()=>{
 const result=createOpenWorldSceneryColliders({trees:[{x:10,z:-4,scale:1.5},{x:0,z:0,scale:.5},{}]});
 assert.equal(result.circles.length,2);assert.equal(result.circles[0].x,10);assert.equal(result.circles[0].radius,1.08);assert.equal(result.circles[1].radius,.36);assert.equal(result.segments.length,0);
});
test('oriented building footprints become four closed wall capsules',()=>{
 const result=createOpenWorldSceneryColliders({buildings:[{x:20,z:30,yaw:0,width:18,depth:22}]});
 assert.equal(result.segments.length,4);assert.equal(result.circles.length,0);
 const xs=result.segments.flatMap(s=>[s.x1,s.x2]),zs=result.segments.flatMap(s=>[s.z1,s.z2]);
 assert.equal(Math.max(...xs)-Math.min(...xs),18);assert.equal(Math.max(...zs)-Math.min(...zs),22);
});
test('invalid inputs fail closed and malformed props are skipped',()=>{
 assert.throws(()=>createOpenWorldSceneryColliders({trees:{}}),/arrays/);
 const result=createOpenWorldSceneryColliders({trees:[{x:NaN,z:0}],buildings:[{x:0,z:0,width:-1,depth:2,yaw:0}]});
 assert.equal(result.circles.length,0);assert.equal(result.segments.length,0);
});

test('roadside geology outcrops become conservative scaled circular collision proxies',()=>{
 const result=createOpenWorldSceneryColliders({rocks:[{x:12,z:-8,scaleX:3,scaleZ:5},{x:0,z:0,scaleX:1.5,scaleZ:2}]});
 assert.equal(result.circles.length,2);assert.ok(Math.abs(result.circles[0].radius-3.6)<1e-9);assert.equal(result.circles[0].kind,'rock-outcrop');assert.ok(Math.abs(result.circles[1].radius-1.44)<1e-9);
});
