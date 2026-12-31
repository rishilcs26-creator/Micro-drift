import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {auditOpenWorldRoadNetwork} from '../src/openWorldRoadNetworkAudit.js';

test('all eleven generated destinations have valid connected regional road graphs and four inner POIs',()=>{
 const destinations=Object.values(MAPS);
 assert.equal(destinations.length,11,'the world must retain all eleven destinations');
 for(const map of destinations){
  const geometry=buildOpenWorldGeometry(map);
  const report=auditOpenWorldRoadNetwork(geometry.roads,{endpointTolerance:1.5});
  assert.ok(geometry.roads.length>100,map.id+' must contain a substantial regional road network');
  assert.equal(report.invalidRoadCount,0,map.id+' must not emit malformed road segments');
  assert.equal(report.componentCount,1,map.id+' road graph must be connected');
  assert.equal(geometry.innerDistricts.length,4,map.id+' must retain four inner destination districts');
  assert.equal(geometry.poiPlacementStats.candidateCount,2025,map.id+' must evaluate the complete deterministic POI search grid');
  assert.ok(geometry.poiPlacementStats.distanceChecks<=geometry.poiPlacementStats.naiveDistanceChecks,map.id+' optimized clearance checks must not exceed the previous brute-force count');
 }
});
