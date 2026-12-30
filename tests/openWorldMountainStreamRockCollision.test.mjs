import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldMountainStreamRockColliders} from '../src/openWorldMountainStreamRockCollision.js';
import {createMountainStreamDetailPlan} from '../src/openWorldMountainStreamDetails.js';
import {createMountainStreamPlan} from '../src/openWorldMountainStreams.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('stream rock collision circles match the rendered rock centre and horizontal scale',()=>{
 const result=createOpenWorldMountainStreamRockColliders([{x:12,z:-8,scale:2,rotation:.3}]);
 assert.equal(result.circles.length,1);
 assert.deepEqual([result.circles[0].x,result.circles[0].z,result.circles[0].radius],[12,-8,2.3]);
 assert.equal(result.circles[0].kind,'mountain-stream-rock');
});
test('generated stream detail rocks receive bounded collision coverage',()=>{
 const streams=createMountainStreamPlan({seed:13,maxPaths:2,minLength:120});
 const detail=createMountainStreamDetailPlan({paths:streams.paths,seed:17,rockCount:24,maxFalls:2});
 const result=createOpenWorldMountainStreamRockColliders(detail.stones);
 assert.equal(result.circles.length,Math.min(256,detail.stones.length));
 assert.ok(result.circles.every(c=>c.radius>0));
});
test('malformed rock records are skipped and invalid settings are rejected',()=>{
 assert.throws(()=>createOpenWorldMountainStreamRockColliders(null),/array/);
 assert.throws(()=>createOpenWorldMountainStreamRockColliders([],{radiusScale:0}),/settings/);
 const result=createOpenWorldMountainStreamRockColliders([{x:NaN,z:0,scale:1},{x:0,z:0,scale:-1}]);
 assert.equal(result.circles.length,0);
});
test('stream rock colliders reset and enter open-world physics only',()=>{
 assert.match(main,/createOpenWorldMountainStreamRockColliders\(streamDetail\.stones\)/);
 assert.match(main,/\.\.\.OPEN_WORLD_STREAM_ROCK_COLLIDERS\.circles/);
 assert.match(main,/OPEN_WORLD_STREAM_ROCK_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(html,/build-485-mountain-stream-rock-collisions-1/);
});
