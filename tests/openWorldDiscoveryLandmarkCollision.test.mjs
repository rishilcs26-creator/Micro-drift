import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldDiscoveryLandmarkColliders} from '../src/openWorldDiscoveryLandmarkCollision.js';
import {createOpenWorldDiscoveryLandmarkPlan} from '../src/openWorldDiscoveryLandmarks.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('landmark plinth collision footprint follows the rendered site anchor and yaw',()=>{
 const result=createOpenWorldDiscoveryLandmarkColliders({sites:[{x:100,z:200,yaw:0,style:0}]});
 assert.equal(result.segments.length,4);
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[-1.9+100,197.9,101.9,197.9]);
 assert.ok(result.segments.every(s=>s.radius===.18&&s.kind==='discovery-landmark-plinth'));
});
test('generated discovery landmark sites receive four footprint edges each',()=>{
 const plan=createOpenWorldDiscoveryLandmarkPlan({stops:[{x:200,z:0,yaw:.3,length:28,width:12}],discoveries:[{id:'ridge-marker'}]});
 const result=createOpenWorldDiscoveryLandmarkColliders(plan);
 assert.equal(plan.sites.length,1);
 assert.equal(result.segments.length,4);
});
test('malformed sites are skipped and invalid collision settings are rejected',()=>{
 assert.throws(()=>createOpenWorldDiscoveryLandmarkColliders(null),/plan/);
 assert.throws(()=>createOpenWorldDiscoveryLandmarkColliders({sites:[]},{radius:0}),/settings/);
 const result=createOpenWorldDiscoveryLandmarkColliders({sites:[{x:NaN,z:0,yaw:0}]});
 assert.equal(result.segments.length,0);
});
test('landmark colliders reset and enter open-world physics only',()=>{
 assert.match(main,/createOpenWorldDiscoveryLandmarkColliders\(discoveryLandmarkPlan\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_DISCOVERY_LANDMARK_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_DISCOVERY_LANDMARK_COLLIDERS\.segments/);
 assert.match(html,/build-488-discovery-landmark-collisions-1/);
});

test('all nineteen discovery landmarks receive plinth collision footprints',()=>{const plan={sites:Array.from({length:19},(_,i)=>({id:'site-'+i,x:i*20,z:400,yaw:i*.05}))};const result=createOpenWorldDiscoveryLandmarkColliders(plan);assert.equal(result.segments.length,76);});
