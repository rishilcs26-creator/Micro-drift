import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldOuterSettlementDiscoveryStops} from '../src/openWorldOuterSettlementDiscoveryStops.js';
import {createOpenWorldDiscoveryPlan} from '../src/openWorldDiscoveries.js';
import {createOpenWorldDiscoveryLandmarkPlan} from '../src/openWorldDiscoveryLandmarks.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {createScenicStopPlan} from '../src/openWorldScenicStops.js';

test('each outer settlement receives one unique clear discovery stop on its local road loop',()=>{
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  const inner=createScenicStopPlan({roads:world.roads.filter(road=>!road.settlementId),districts:world.districts,seed:map.id.length+901,count:3});
  const outer=createOpenWorldOuterSettlementDiscoveryStops({settlements:world.outerSettlements,roads:world.roads,reservedStops:inner.stops,seed:map.id.length+2201});
  assert.equal(outer.stops.length,8,map.id);
  assert.equal(new Set(outer.stops.map(stop=>stop.settlementId)).size,8,map.id);
  assert.ok(outer.stops.every(stop=>stop.settlementName&&stop.length>=18&&stop.width>=8),map.id);
  assert.ok(outer.stops.every(stop=>Math.hypot(stop.x,stop.z)>=95),map.id);
  const all=[...inner.stops,...outer.stops];
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert.ok(Math.hypot(all[i].x-all[j].x,all[i].z-all[j].z)>=145-1e-6,map.id+' discovery spacing');
  const discoveries=createOpenWorldDiscoveryPlan({stops:all,destinationId:map.id}).discoveries;
  const landmarks=createOpenWorldDiscoveryLandmarkPlan({stops:all,discoveries});
  assert.equal(discoveries.length,11,map.id);
  assert.equal(landmarks.sites.length,11,map.id);
  assert.equal(new Set(discoveries.map(item=>item.title)).size,11,map.id);
 }
});

test('outer settlement discovery placement is deterministic',()=>{
 const world=buildOpenWorldGeometry(MAPS.desk);
 const a=createOpenWorldOuterSettlementDiscoveryStops({settlements:world.outerSettlements,roads:world.roads,seed:33});
 const b=createOpenWorldOuterSettlementDiscoveryStops({settlements:world.outerSettlements,roads:world.roads,seed:33});
 assert.deepEqual(a,b);
});

test('missing local roads and invalid settings fail closed',()=>{
 const world=buildOpenWorldGeometry(MAPS.desk);
 assert.throws(()=>createOpenWorldOuterSettlementDiscoveryStops({settlements:world.outerSettlements,roads:[]}),/local road network/);
 assert.throws(()=>createOpenWorldOuterSettlementDiscoveryStops({settlements:world.outerSettlements,roads:world.roads,seed:NaN}),RangeError);
});
