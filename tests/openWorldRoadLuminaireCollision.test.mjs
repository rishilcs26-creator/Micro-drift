import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadLuminaireColliders} from '../src/openWorldRoadLuminaireCollision.js';
import {createRoadsideLuminairePlan} from '../src/openWorldLuminaires.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('light-pole collision circles use the exact rendered luminaire positions',()=>{
 const result=createOpenWorldRoadLuminaireColliders([{x:12,z:-8},{x:-4,z:17}]);
 assert.deepEqual(result.circles.map(c=>[c.x,c.z]),[[12,-8],[-4,17]]);
 assert.ok(result.circles.every(c=>c.radius===.24&&c.kind==='road-luminaire-pole'));
});
test('generated luminaire plans receive bounded collision coverage',()=>{
 const plan=createRoadsideLuminairePlan([{x:0,z:0,yaw:0,length:240,width:12}],{maxLights:6,minRoadLength:110,shoulderOffset:6.2,seed:3});
 const result=createOpenWorldRoadLuminaireColliders(plan);
 assert.equal(result.circles.length,plan.length);
 assert.ok(result.circles.length<=20);
});
test('malformed entries are skipped and invalid settings are rejected',()=>{
 assert.throws(()=>createOpenWorldRoadLuminaireColliders(null),/array/);
 assert.throws(()=>createOpenWorldRoadLuminaireColliders([],{radius:0}),/settings/);
 assert.equal(createOpenWorldRoadLuminaireColliders([{x:NaN,z:0},{x:0,z:Infinity}]).circles.length,0);
});
test('luminaire colliders reset and are wired into open-world physics only',()=>{
 assert.match(main,/createOpenWorldRoadLuminaireColliders\(luminairePlan\)/);
 assert.match(main,/OPEN_WORLD_ROAD_LUMINAIRE_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.OPEN_WORLD_ROAD_LUMINAIRE_COLLIDERS\.circles/);
 assert.match(html,/build-486-road-luminaire-collisions-1/);
});
