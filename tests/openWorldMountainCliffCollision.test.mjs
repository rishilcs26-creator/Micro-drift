import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldMountainCliffColliders} from '../src/openWorldMountainCliffCollision.js';
import {createDistantMountainRangePlan} from '../src/openWorldDistantMountains.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('mountain cliff proxies are placed on the generated radial cliff faces',()=>{
 const peaks=[{x:1000,z:0,width:120},{x:0,z:-2000,width:200}];
 const result=createOpenWorldMountainCliffColliders(peaks);
 assert.equal(result.circles.length,2);
 assert.ok(Math.abs(result.circles[0].x-1059)<1e-9);
 assert.ok(Math.abs(result.circles[0].z)<1e-9);
 assert.ok(result.circles[1].z< -2000);
 assert.ok(result.circles.every(c=>c.kind==='mountain-cliff'&&c.radius>0));
 assert.equal(Object.isFrozen(result),true);
 assert.equal(Object.isFrozen(result.circles),true);
});
test('mountain cliff proxy generation filters malformed peaks and respects its cap',()=>{
 const peaks=[null,{x:NaN,z:2,width:10},{x:100,z:0,width:100},{x:0,z:100,width:100}];
 const result=createOpenWorldMountainCliffColliders(peaks,{maxPeaks:1});
 assert.equal(result.circles.length,1);
 assert.throws(()=>createOpenWorldMountainCliffColliders(null),/array/);
 assert.throws(()=>createOpenWorldMountainCliffColliders([],{radiusScale:0}),/settings/);
});
test('the generated first mountain ring is connected to open-world-only physics and reset on rebuild',()=>{
 const plan=createDistantMountainRangePlan({seed:17,layers:3,peaksPerLayer:36});
 const colliders=createOpenWorldMountainCliffColliders(plan.peaks,{maxPeaks:36});
 assert.equal(colliders.circles.length,36);
 assert.match(main,/createOpenWorldMountainCliffColliders\(mountainPlan\.peaks/);
 assert.match(main,/OPEN_WORLD_MOUNTAIN_CLIFF_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/colliders:activeGameMode==='openWorld'\?\{segments:\[\.\.\.OPEN_WORLD_MOUNTAIN_CLIFF_COLLIDERS\.segments,\.\.\.OPEN_WORLD_SCENERY_COLLIDERS\.segments,\.\.\.OPEN_WORLD_ROADSIDE_COLLIDERS\.segments,\.\.\.OPEN_WORLD_BARRIER_COLLIDERS\.segments,\.\.\.OPEN_WORLD_RETAINING_WALL_COLLIDERS\.segments,\.\.\.OPEN_WORLD_ROAD_CUT_COLLIDERS\.segments,\.\.\.OPEN_WORLD_DRAINAGE_HEADWALL_COLLIDERS\.segments,\.\.\.OPEN_WORLD_SCENIC_STOP_COLLIDERS\.segments,\.\.\.OPEN_WORLD_TRAFFIC_COLLIDERS\.segments,\.\.\.OPEN_WORLD_DISCOVERY_LANDMARK_COLLIDERS\.segments\]/);
 assert.match(html,/build-480-mountain-cliff-collision-1/);
});
