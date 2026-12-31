import test from 'node:test';
import assert from 'node:assert/strict';
import {auditOpenWorldRoadNetwork} from '../src/openWorldRoadNetworkAudit.js';

test('connected chain and T junction are identified',()=>{
 const roads=[
  {x:0,z:5,yaw:0,length:10,width:8},
  {x:0,z:15,yaw:0,length:10,width:8},
  {x:5,z:10,yaw:Math.PI/2,length:10,width:8}
 ];
 const report=auditOpenWorldRoadNetwork(roads);
 assert.equal(report.roadCount,3);
 assert.equal(report.componentCount,1);
 assert.equal(report.connected,true);
 assert.equal(report.junctionCount,1);
 assert.equal(report.endpointJunctionCount,1);
 assert.equal(report.terminalCount,3);
});
test('interior X crossings connect road components and are counted once',()=>{
 const report=auditOpenWorldRoadNetwork([
  {x:5,z:5,yaw:Math.PI/2,length:10,width:8},
  {x:5,z:5,yaw:0,length:20,width:8}
 ]);
 assert.equal(report.componentCount,1);
 assert.equal(report.connected,true);
 assert.equal(report.intersectionCount,1);
 assert.equal(report.intersectingRoadPairCount,1);
 assert.equal(report.junctionCount,1);
});
test('endpoint-to-interior T crossings connect road components',()=>{
 const report=auditOpenWorldRoadNetwork([
  {x:0,z:0,yaw:0,length:20,width:8},
  {x:5,z:0,yaw:Math.PI/2,length:10,width:8}
 ]);
 assert.equal(report.componentCount,1);
 assert.equal(report.connected,true);
 assert.equal(report.intersectionCount,1);
});
test('separate road islands are reported as disconnected components',()=>{
 const report=auditOpenWorldRoadNetwork([
  {x:0,z:5,yaw:0,length:10,width:8},
  {x:100,z:5,yaw:0,length:10,width:8},
  {x:200,z:5,yaw:0,length:10,width:8}
 ]);
 assert.equal(report.componentCount,3);
 assert.equal(report.isolatedRoadCount,3);
 assert.equal(report.connected,false);
});
test('endpoint tolerance is configurable and invalid segments are counted',()=>{
 const roads=[
  {x:0,z:5,yaw:0,length:10,width:8},
  {x:0,z:15.8,yaw:0,length:10,width:8},
  {x:0,z:NaN,yaw:0,length:10,width:8}
 ];
 assert.equal(auditOpenWorldRoadNetwork(roads,{endpointTolerance:.5}).componentCount,2);
 const tolerant=auditOpenWorldRoadNetwork(roads,{endpointTolerance:2});
 assert.equal(tolerant.componentCount,1);
 assert.equal(tolerant.invalidRoadCount,1);
});
test('empty networks and invalid settings are handled safely',()=>{
 assert.equal(auditOpenWorldRoadNetwork([]).connected,true);
 assert.throws(()=>auditOpenWorldRoadNetwork(null),TypeError);
 assert.throws(()=>auditOpenWorldRoadNetwork([],{endpointTolerance:0}),RangeError);
});

test('spatial broad phase avoids quadratic checks for separated regional segments',()=>{
 const roads=Array.from({length:1200},(_,i)=>({x:0,z:i*200,yaw:Math.PI/2,length:20,width:8}));
 const report=auditOpenWorldRoadNetwork(roads);
 assert.equal(report.roadCount,1200);
 assert.equal(report.componentCount,1200);
 assert.equal(report.intersectionCount,0);
 assert.ok(report.broadPhaseCandidatePairCount<1200*12,'sparse network must not generate all-pairs candidates');
 assert.equal(report.longSegmentCount,0);
});
test('long-segment fallback still detects a crossing without grid fan-out',()=>{
 const report=auditOpenWorldRoadNetwork([
  {x:0,z:0,yaw:Math.PI/4,length:100000,width:10},
  {x:0,z:0,yaw:0,length:40,width:8}
 ]);
 assert.equal(report.componentCount,1);
 assert.equal(report.intersectionCount,1);
 assert.equal(report.longSegmentCount,1);
});
