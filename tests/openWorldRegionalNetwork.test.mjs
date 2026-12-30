import test from 'node:test';
import assert from 'node:assert/strict';
import {buildOpenWorldGeometry,MAPS} from '../src/maps.js';
test('every destination receives a connected kilometre-scale road network',()=>{
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  assert.equal(world.regionalNetwork.connected,true,map.id);
  assert.equal(world.regionalNetwork.orbitalRoads,2,map.id);
  assert.equal(world.regionalNetwork.radialConnections,8,map.id);
  assert.ok(world.roads.length>100,map.id+': regional road coverage');
  assert.ok(world.ribbons.length>map.route.length,map.id+': added road ribbons');
  const extent=Math.max(...world.ribbons.flat(1).map(p=>Math.hypot(p[0],p[1])));
  assert.ok(extent>1000&&extent<1200,map.id+': regional road extent '+extent);
  assert.equal(world.districts.length,4,map.id);
 }
});
test('regional loops close cleanly and retain finite road geometry',()=>{
 const world=buildOpenWorldGeometry(MAPS.desk);
 const loops=world.ribbons.filter(path=>path.length===25);
 assert.equal(loops.length,2);
 for(const loop of loops)assert.deepEqual(loop[0],loop.at(-1));
 assert.ok(world.roads.every(road=>[road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)));
});
