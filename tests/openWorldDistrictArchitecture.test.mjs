import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {createOpenWorldArchitecturePlan} from '../src/openWorldArchitecture.js';
import {createOpenWorldObstacleColliders} from '../src/openWorldCollision.js';
test('every destination receives a denser full-scale civic and service building plan',()=>{
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  const plan=createOpenWorldArchitecturePlan({roads:world.roads,districts:world.districts,seed:Object.keys(MAPS).indexOf(map.id)+41});
  assert.ok(plan.buildings.length>=12,map.id+': expected expanded district architecture');
  assert.ok(plan.buildings.length<=20,map.id+': bounded building count');
  const collisions=createOpenWorldObstacleColliders({buildings:plan.buildings});
  assert.equal(collisions.segments.length,plan.buildings.length*4,map.id);
  assert.ok(plan.buildings.every(b=>b.width>0&&b.depth>0&&b.height>0));
 }
});
