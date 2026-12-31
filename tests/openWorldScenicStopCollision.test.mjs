import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldScenicStopColliders} from '../src/openWorldScenicStopCollision.js';
import {createScenicStopPlan} from '../src/openWorldScenicStops.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('scenic pull-off guardrails and sign posts align with the rendered structures',()=>{
 const result=createOpenWorldScenicStopColliders([{x:100,z:200,yaw:0,length:28,width:12}]);
 assert.equal(result.segments.length,2);
 assert.deepEqual(result.segments.map(s=>[(s.x1+s.x2)*.5,(s.z1+s.z2)*.5]),[[100,193.45],[100,206.55]]);
 assert.equal(result.segments[0].radius,.12);
 assert.equal(result.circles.length,7);
 assert.deepEqual([result.circles[6].x,result.circles[6].z],[100,209.52]);
 assert.equal(result.circles[6].kind,'scenic-stop-sign-post');
});
test('generated scenic stop plans produce bounded rail and post colliders',()=>{
 const plan=createScenicStopPlan({roads:[{x:300,z:0,yaw:0,length:220,width:12}],districts:[],seed:7,count:1});
 const result=createOpenWorldScenicStopColliders(plan.stops);
 assert.equal(result.segments.length,2);
 assert.equal(result.circles.length,7);
});
test('malformed stops are skipped and invalid collision settings are rejected',()=>{
 assert.throws(()=>createOpenWorldScenicStopColliders(null),/array/);
 assert.throws(()=>createOpenWorldScenicStopColliders([],{railRadius:0}),/settings/);
 const result=createOpenWorldScenicStopColliders([{x:NaN,z:0,yaw:0,length:28,width:12}]);
 assert.equal(result.segments.length,0);
 assert.equal(result.circles.length,0);
});
test('scenic stop colliders reset and enter open-world physics only',()=>{
 assert.match(main,/createOpenWorldScenicStopColliders\(scenicStops\.stops\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_SCENIC_STOP_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_SCENIC_STOP_COLLIDERS\.segments/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_SCENIC_STOP_COLLIDERS\.circles/);
 assert.match(html,/build-486-scenic-stop-collisions-1/);
});

test('all nineteen scenic bays receive guardrail and sign-post collision proxies',()=>{const stops=Array.from({length:19},(_,i)=>({x:i*180,z:300,yaw:i*.1,length:30,width:14}));const result=createOpenWorldScenicStopColliders(stops);assert.equal(result.segments.length,38);assert.equal(result.circles.length,133);assert.throws(()=>createOpenWorldScenicStopColliders(stops,{maxStops:25}),/settings/);});
