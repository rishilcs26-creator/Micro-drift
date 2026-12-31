import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadsideColliders} from '../src/openWorldRoadsideCollision.js';
import {createRoadsideLuminairePlan} from '../src/openWorldLuminaires.js';
import {createRoadDirectionGantryPlan} from '../src/openWorldDirectionGantries.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('roadside lamp posts become compact static vehicle colliders',()=>{
 const result=createOpenWorldRoadsideColliders({luminaires:[{x:12,z:-8},{x:0,z:0},{}]});
 assert.equal(result.circles.length,2);
 assert.equal(result.circles[0].radius,.22);
 assert.equal(result.circles[0].kind,'roadside-lamp-post');
});
test('gantry support colliders follow both oriented support positions',()=>{
 const result=createOpenWorldRoadsideColliders({gantries:[{x:10,z:20,yaw:0,supportOffset:8}]});
 assert.equal(result.circles.length,2);
 assert.deepEqual(result.circles.map(c=>[c.x,c.z]),[[2,20],[18,20]]);
 assert.ok(result.circles.every(c=>c.kind==='direction-gantry-support'&&c.radius===.48));
});
test('generated luminaire and gantry plans produce matching collider counts',()=>{
 const roads=[{x:0,z:0,yaw:0,length:220,width:12},{x:300,z:100,yaw:.4,length:180,width:10}];
 const lamps=createRoadsideLuminairePlan(roads,{maxLights:2,minRoadLength:110,seed:7});
 const gantries=createRoadDirectionGantryPlan(roads,{maxGantries:2,minLength:90,minSpacing:180,seed:7});
 const result=createOpenWorldRoadsideColliders({luminaires:lamps,gantries});
 assert.equal(result.circles.length,lamps.length+gantries.length*2);
});
test('invalid roadside plans fail closed and malformed entries are skipped',()=>{
 assert.throws(()=>createOpenWorldRoadsideColliders({luminaires:{}}),/arrays/);
 assert.throws(()=>createOpenWorldRoadsideColliders({lampRadius:0}),/radii/);
 const result=createOpenWorldRoadsideColliders({luminaires:[{x:NaN,z:0}],gantries:[{x:0,z:0,yaw:0,supportOffset:-1}]});
 assert.equal(result.circles.length,0);
});
test('roadside collision proxies are merged only into open-world vehicle physics and reset on rebuild',()=>{
 assert.match(main,/createOpenWorldRoadsideColliders\(\{luminaires:luminairePlan,gantries\}\)/);
 assert.match(main,/setWorldEnvironmentState\('collisionRegistries',createWorldCollisionRegistries\(\)\)/);
 assert.ok(main.includes('createWorldCollisionBundle({'));
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_MOUNTAIN_CLIFF_COLLIDERS\.circles/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_SCENERY_COLLIDERS\.circles/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROADSIDE_COLLIDERS\.circles/);
 assert.match(main,/colliders:activeGameMode==='openWorld'\?OPEN_WORLD_COLLISION_QUERY:getWorldBuildState\(\)\.TRACK_COLLIDERS/);
 assert.match(main,/build-481-roadside-infrastructure-collisions-2/);
 assert.match(html,/build-481-roadside-infrastructure-collisions-2/);
});
