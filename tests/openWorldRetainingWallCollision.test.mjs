import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRetainingWallColliders} from '../src/openWorldRetainingWallCollision.js';
import {createRoadRetainingWallPlan} from '../src/openWorldRetainingWalls.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('retaining wall panels become horizontal capsules aligned to rendered panel spans',()=>{
 const result=createOpenWorldRetainingWallColliders([{x:10,z:20,yaw:0,width:14,height:4}]);
 assert.equal(result.segments.length,1);
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[10,13,10,27]);
 assert.equal(result.segments[0].radius,.3);
 assert.equal(result.segments[0].kind,'retaining-wall-panel');
});
test('generated retaining wall plan collider count respects the configured cap',()=>{
 const roads=[{x:0,z:0,yaw:0,length:240,width:12},{x:300,z:0,yaw:.3,length:210,width:10}];
 const plan=createRoadRetainingWallPlan(roads,{maxRoads:2,minLength:110,offset:7.2,segmentLength:14,maxSegments:48,seed:12});
 const result=createOpenWorldRetainingWallColliders(plan.walls);
 assert.equal(result.segments.length,Math.min(192,plan.walls.length));
 assert.ok(result.segments.every(s=>s.radius>0));
});
test('malformed wall records are skipped and invalid settings fail closed',()=>{
 assert.throws(()=>createOpenWorldRetainingWallColliders(null),/array/);
 assert.throws(()=>createOpenWorldRetainingWallColliders([],{radius:0}),/settings/);
 const result=createOpenWorldRetainingWallColliders([{x:NaN,z:0,yaw:0,width:4},{x:0,z:0,yaw:0,width:-2}]);
 assert.equal(result.segments.length,0);
});
test('retaining wall colliders use the same generated plan and only enter open-world physics',()=>{
 assert.match(main,/createOpenWorldRetainingWallColliders\(retaining\.walls\)/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_RETAINING_WALL_COLLIDERS\.segments/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_RETAINING_WALL_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(html,/build-482-retaining-wall-collisions-1/);
});
