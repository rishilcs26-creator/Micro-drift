import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry,MAP_WORLD_SCALE} from '../src/maps.js';
import {auditOpenWorldRoadNetwork} from '../src/openWorldRoadNetworkAudit.js';

test('every destination receives a full regional road network, four inner POIs and eight outer settlements',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.ok(layout.regionalRoads.pathCount>=18,map.name+' regional road count');
  assert.ok(layout.regionalRoads.outerRadius>=1000,map.name+' regional road reach');
  assert.ok(layout.regionalRoads.totalLength>=12000,map.name+' regional road length');
  assert.ok(layout.roads.length>=180,map.name+' road segment count');
  assert.equal(layout.innerDistricts.length,4,map.name+' inner POI count');
  assert.equal(layout.outerSettlements.length,8,map.name+' outer settlement count');
  assert.equal(layout.outerSettlementRoads.roads.length,40,map.name+' outer settlement road count');
  assert.equal(layout.outerSettlementRoads.paths.length,16,map.name+' outer settlement path count');
  assert.equal(layout.districts.length,12,map.name+' total district count');
  assert.ok(layout.innerDistricts.every(d=>Math.abs(d.x)<=1400&&Math.abs(d.z)<=1400));
  assert.ok(layout.outerSettlements.every(d=>Math.hypot(d.x,d.z)>=3600&&Math.hypot(d.x,d.z)<=4300));
  assert.ok(layout.outerSettlements.every(d=>d.clearance>=120),map.name+' outer settlement road clearance');
  assert.equal(new Set(layout.districts.map(d=>d.id)).size,layout.districts.length,map.name+' unique district IDs');
  assert.ok(layout.ribbons.length>layout.regionalRoads.pathCount,map.name+' retains the destination street network');
  assert.ok(layout.ribbons.every(ribbon=>ribbon.points.length>=2&&ribbon.width>0));
  assert.ok(layout.roads.filter(road=>!['remote-scenic-trail','remote-highland-loop'].includes(road.kind)).every(road=>Number.isFinite(road.x)&&Number.isFinite(road.z)&&road.width>=8));
  assert.ok(layout.roads.filter(road=>['remote-scenic-trail','remote-highland-loop'].includes(road.kind)).every(road=>Number.isFinite(road.x)&&Number.isFinite(road.z)&&road.width>=5.8));

 }
 assert.equal(MAP_WORLD_SCALE,8);
});


test('all eleven generated destination road networks have valid, connected at-grade topology',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map),report=auditOpenWorldRoadNetwork(layout.roads,{endpointTolerance:1.5});
  assert.equal(report.invalidRoadCount,0,map.name+' must not emit malformed road segments');
  assert.equal(report.componentCount,1,map.name+' road graph must be connected through endpoints and at-grade crossings');
  assert.equal(report.connected,true,map.name+' must have one connected road network');
 }
});
