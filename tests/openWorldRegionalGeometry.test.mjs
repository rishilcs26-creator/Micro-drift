import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry,MAP_WORLD_SCALE} from '../src/maps.js';

test('every destination receives a full regional road network, four inner POIs and eight outer settlements',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.ok(layout.regionalRoads.pathCount>=18,map.name+' regional road count');
  assert.ok(layout.regionalRoads.outerRadius>=1000,map.name+' regional road reach');
  assert.ok(layout.regionalRoads.totalLength>=12000,map.name+' regional road length');
  assert.ok(layout.roads.length>=180,map.name+' road segment count');
  assert.equal(layout.innerDistricts.length,4,map.name+' inner POI count');
  assert.equal(layout.outerSettlements.length,8,map.name+' outer settlement count');
  assert.equal(layout.districts.length,12,map.name+' total district count');
  assert.equal(layout.settlementAccessRoads.length,8,map.name+' settlement access road count');
  assert.equal(layout.ribbons.filter(ribbon=>ribbon.kind==='settlement-access').length,8,map.name+' settlement access ribbons');
  assert.ok(layout.regionalRoads.settlementAccessLength>0,map.name+' settlement access length');
  assert.ok(layout.innerDistricts.every(d=>Math.abs(d.x)<=1400&&Math.abs(d.z)<=1400));
  assert.ok(layout.outerSettlements.every(d=>Math.hypot(d.x,d.z)>=3600&&Math.hypot(d.x,d.z)<=4300));
  assert.ok(layout.outerSettlements.every(d=>d.clearance>=120),map.name+' outer settlement road clearance');
  assert.equal(new Set(layout.districts.map(d=>d.id)).size,layout.districts.length,map.name+' unique district IDs');
  assert.ok(layout.ribbons.length>layout.regionalRoads.pathCount,map.name+' retains the destination street network');
  assert.ok(layout.ribbons.every(ribbon=>ribbon.points.length>=2&&ribbon.width>0));
  assert.ok(layout.roads.every(road=>Number.isFinite(road.x)&&Number.isFinite(road.z)&&road.width>=8));

 }
 assert.equal(MAP_WORLD_SCALE,8);
});
