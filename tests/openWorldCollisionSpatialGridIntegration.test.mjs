import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const engine=readFileSync(new URL('../src/engine.js',import.meta.url),'utf8');
test('static open-world colliders are indexed once per destination and reused by physics',()=>{
 assert.ok(main.includes('createWorldCollisionBundle({'));
 assert.match(main,/colliders:activeGameMode==='openWorld'\?getWorldCollisionQuery\(\):getWorldBuildState\(\)\.TRACK_COLLIDERS/);
 assert.match(main,/function getWorldCollisionQuery\(\)\{return getCommittedWorldResource\('collision'\)\?\.query\?\?EMPTY_WORLD_COLLISION_QUERY\}/);
});
test('moving ambient traffic remains a separate dynamic collision layer',()=>{
 assert.ok(main.includes("getCommittedWorldResource('collision')?.setDynamic(getOpenWorldCollisionRegistries().OPEN_WORLD_TRAFFIC_COLLIDERS)"));
 assert.match(engine,/for\(const wall of colliders\.dynamicSegments\|\|\[\]\)/);
 assert.match(engine,/for\(const obstacle of colliders\.dynamicCircles\|\|\[\]\)/);
});
test('engine uses the broadphase for static candidates while preserving legacy track arrays',()=>{
 assert.match(engine,/forEachNearbyCollision\(colliders\.spatialGrid,this\.x,this\.z/);
 assert.match(engine,/for\(const wall of colliders\.segments\|\|\[\]\)/);
});
