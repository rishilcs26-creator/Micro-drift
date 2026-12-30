import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry,MAP_WORLD_SCALE} from '../src/maps.js';

test('every destination receives a kilometre-scale regional network and four separated POIs',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.ok(layout.regionalRoads.pathCount>=18,map.name+' regional road count');
  assert.ok(layout.regionalRoads.outerRadius>=1000,map.name+' regional road reach');
  assert.ok(layout.regionalRoads.totalLength>=12000,map.name+' regional road length');
  assert.ok(layout.roads.length>=180,map.name+' road segment count');
  assert.equal(layout.districts.length,4,map.name+' POI count');
  assert.equal(layout.ribbons.length,layout.regionalRoads.pathCount+ (layout.ribbons.length-layout.regionalRoads.pathCount));
  assert.ok(layout.ribbons.every(ribbon=>ribbon.points.length>=2&&ribbon.width>0));
  assert.ok(layout.roads.every(road=>Number.isFinite(road.x)&&Number.isFinite(road.z)&&road.width>=8));
  assert.ok(layout.districts.every(d=>Math.abs(d.x)<=1400&&Math.abs(d.z)<=1400));
 }
 assert.equal(MAP_WORLD_SCALE,8);
});
