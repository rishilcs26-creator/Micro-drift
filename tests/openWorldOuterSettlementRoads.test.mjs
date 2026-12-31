import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldOuterSettlementRoadPlan} from '../src/openWorldOuterSettlementRoads.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {auditOpenWorldRoadNetwork} from '../src/openWorldRoadNetworkAudit.js';

test('each outer settlement gets one closed local loop and one feeder to its regional node',()=>{
 const layout=buildOpenWorldGeometry(MAPS.desk),plan=layout.outerSettlementRoads;
 assert.equal(plan.settlementCount,8);
 assert.equal(plan.loopCount,8);
 assert.equal(plan.feederCount,8);
 assert.equal(plan.paths.length,16);
 assert.equal(plan.roads.length,40);
 assert.ok(plan.paths.filter(path=>path.closed).every(path=>path.points.length===4&&path.kind==='outer-settlement-loop'));
 assert.ok(plan.paths.filter(path=>!path.closed).every(path=>path.points.length===2&&path.kind==='outer-settlement-feeder'));
 assert.ok(plan.roads.every(road=>Number.isFinite(road.x)&&Number.isFinite(road.z)&&road.length>0&&road.width===9.2&&typeof road.settlementId==='string'));
 assert.ok(plan.totalLength>0);
});

test('settlement feeders start at regional junctions and end on the outer loop edge',()=>{
 const layout=buildOpenWorldGeometry(MAPS.desk),plan=layout.outerSettlementRoads;
 for(let i=0;i<8;i++){
  const settlement=layout.outerSettlements[i],node=layout.regionalRoads.outerNodes[i],feeder=plan.paths[i*2+1],loop=plan.paths[i*2];
  assert.ok(Math.hypot(feeder.points[0][0]-node.x*8,feeder.points[0][1]-node.z*8)<1e-6);
  assert.ok(loop.points.some(point=>Math.hypot(point[0]-feeder.points[1][0],point[1]-feeder.points[1][1])<1e-6));
  assert.ok(Math.hypot(feeder.points[1][0]-settlement.x,feeder.points[1][1]-settlement.z)>=90);
 }
});

test('all eleven maps expose eight connected settlement loops and feeder roads',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.equal(layout.outerSettlementRoads.loopCount,8,map.id);
  assert.equal(layout.outerSettlementRoads.feederCount,8,map.id);
  assert.equal(layout.outerSettlementRoads.roads.length,40,map.id);
  assert.ok(layout.ribbons.some(ribbon=>ribbon.kind==='outer-settlement-feeder'),map.id);
  assert.ok(layout.roads.some(road=>road.kind==='outer-settlement-loop'),map.id);
  assert.equal(auditOpenWorldRoadNetwork(layout.roads,{endpointTolerance:1.5}).connected,true,map.id+' road graph remains connected');
 }
});

test('invalid settlement-road inputs fail closed',()=>{
 assert.throws(()=>createOpenWorldOuterSettlementRoadPlan({settlements:[],outerNodes:[]}),TypeError);
 assert.throws(()=>createOpenWorldOuterSettlementRoadPlan({settlements:[{x:0,z:0}],outerNodes:[{x:0,z:0}],worldScale:0}),RangeError);
 assert.throws(()=>createOpenWorldOuterSettlementRoadPlan({settlements:[{x:NaN,z:0}],outerNodes:[{x:0,z:0}]}),TypeError);
});
