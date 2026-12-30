import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const engine=readFileSync(new URL('../src/engine.js',import.meta.url),'utf8');
test('static open-world colliders are indexed once per destination and reused by physics',()=>{
 assert.match(main,/OPEN_WORLD_COLLISION_QUERY\.spatialGrid=createCollisionSpatialGrid/);
 assert.match(main,/colliders:activeGameMode==='openWorld'\?OPEN_WORLD_COLLISION_QUERY:TRACK_COLLIDERS/);
 assert.match(main,/OPEN_WORLD_COLLISION_QUERY\.spatialGrid=null/);
});
test('moving ambient traffic remains a separate dynamic collision layer',()=>{
 assert.match(main,/OPEN_WORLD_COLLISION_QUERY\.dynamicSegments=OPEN_WORLD_TRAFFIC_COLLIDERS\.segments/);
 assert.match(main,/OPEN_WORLD_COLLISION_QUERY\.dynamicCircles=OPEN_WORLD_TRAFFIC_COLLIDERS\.circles/);
 assert.match(engine,/for\(const wall of colliders\.dynamicSegments\|\|\[\]\)/);
 assert.match(engine,/for\(const obstacle of colliders\.dynamicCircles\|\|\[\]\)/);
});
test('engine uses the broadphase for static candidates while preserving legacy track arrays',()=>{
 assert.match(engine,/forEachNearbyCollision\(colliders\.spatialGrid,this\.x,this\.z/);
 assert.match(engine,/for\(const wall of colliders\.segments\|\|\[\]\)/);
});
