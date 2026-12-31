import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldNightMarkerColliders} from '../src/openWorldNightMarkerCollision.js';
import {createNightRoadMarkerPlan} from '../src/nightRoadMarkers.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('night marker circles follow the visible post positions',()=>{
 const result=createOpenWorldNightMarkerColliders([{x:12,z:-8},{x:-4,z:17}]);
 assert.deepEqual(result.circles.map(c=>[c.x,c.z]),[[12,-8],[-4,17]]);
 assert.ok(result.circles.every(c=>c.radius===.14&&c.kind==='night-road-marker'));
});
test('generated marker plan is bounded and every valid marker is represented',()=>{
 const plan=createNightRoadMarkerPlan([{x:0,z:0,yaw:0,length:180,width:12}],{spacing:34,maxMarkers:520,shoulderOffset:3.4});
 const result=createOpenWorldNightMarkerColliders(plan);
 assert.equal(result.circles.length,plan.length);
 assert.ok(result.circles.length<=520);
});
test('malformed markers are skipped and invalid settings are rejected',()=>{
 assert.throws(()=>createOpenWorldNightMarkerColliders(null),/array/);
 assert.throws(()=>createOpenWorldNightMarkerColliders([],{radius:0}),/settings/);
 assert.equal(createOpenWorldNightMarkerColliders([{x:NaN,z:0},{x:0,z:Infinity}]).circles.length,0);
});
test('marker collision state resets and enters open-world physics only',()=>{
 assert.match(main,/createOpenWorldNightMarkerColliders\(markerPlan\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_NIGHT_MARKER_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_NIGHT_MARKER_COLLIDERS\.circles/);
 assert.match(html,/build-487-night-marker-collisions-1/);
});
