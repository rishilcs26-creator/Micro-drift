import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRemoteTrailPlan} from '../src/openWorldRemoteTrailNetwork.js';
import {createOpenWorldSettlementFabric} from '../src/openWorldSettlementFabric.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
const nodes=Array.from({length:8},(_,i)=>({x:Math.cos(.37+i*Math.PI/4)*540,z:Math.sin(.37+i*Math.PI/4)*540}));
const settlements=Array.from({length:8},(_,i)=>({id:'outer-'+i,name:'Outer '+i,x:Math.cos(i*Math.PI/4)*4400,z:Math.sin(i*Math.PI/4)*4400,ringIndex:i}));
test('remote access trails join all regional nodes to one continuous highland loop',()=>{
 const p=createOpenWorldRemoteTrailPlan({outerNodes:nodes,seed:23});
 assert.equal(p.trailCount,8);assert.equal(p.loopCount,1);assert.equal(p.paths.length,9);
 for(let i=0;i<8;i++){assert.deepEqual(p.paths[i].points[0],[nodes[i].x,nodes[i].z]);assert.deepEqual(p.paths[i].points.at(-1),p.paths[8].points[i*8]);assert.ok(p.paths[i].length>12);}
 assert.equal(p.paths[8].points.length,64);assert.ok(p.totalLength>2500);assert.ok(p.bounds.maxX<=600&&p.bounds.minX>=-600&&p.bounds.maxZ<=600&&p.bounds.minZ>=-600);
 assert.deepEqual(p,createOpenWorldRemoteTrailPlan({outerNodes:nodes,seed:23}));
});
test('settlement fabric creates four district types and connected local street paths for eight towns',()=>{
 const p=createOpenWorldSettlementFabric({settlements,outerNodes:nodes,worldScale:8,seed:582});
 assert.equal(p.settlementCount,8);assert.equal(p.districtCount,32);assert.equal(p.streetCount,64);
 assert.equal(p.paths.filter(x=>x.kind==='settlement-main-street').length,8);
 assert.equal(p.paths.filter(x=>x.kind==='settlement-cross-street').length,16);
 assert.equal(p.paths.filter(x=>x.kind==='settlement-market-lane').length,8);
 assert.equal(p.paths.filter(x=>x.kind==='settlement-gateway').length,32);
 assert.deepEqual(new Set(p.districts.map(x=>x.kind)),new Set(['residential','market','workshop','farmstead']));
 assert.deepEqual(p,createOpenWorldSettlementFabric({settlements,outerNodes:nodes,worldScale:8,seed:582}));
});
test('invalid network inputs fail early',()=>{
 assert.throws(()=>createOpenWorldRemoteTrailPlan({outerNodes:[]}),TypeError);
 assert.throws(()=>createOpenWorldRemoteTrailPlan({outerNodes:nodes,ringSegments:63}),RangeError);
 assert.throws(()=>createOpenWorldSettlementFabric({settlements:settlements.slice(1),outerNodes:nodes,worldScale:8}),RangeError);
 assert.throws(()=>createOpenWorldSettlementFabric({settlements,outerNodes:nodes,worldScale:8,roadWidth:20}),RangeError);
});
test('all eleven maps include remote access and mixed-use settlement fabric in their shared road and ribbon geometry',()=>{
 for(const map of Object.values(MAPS)){
  const p=buildOpenWorldGeometry(map);
  assert.equal(p.remoteTrailNetwork.trailCount,8,map.id);
  assert.equal(p.remoteTrailNetwork.loopCount,1,map.id);
  assert.equal(p.settlementFabric.settlementCount,8,map.id);
  assert.equal(p.settlementFabric.districtCount,32,map.id);
  assert.equal(p.ribbons.filter(x=>x.kind==='remote-scenic-trail').length,8,map.id);
  assert.equal(p.ribbons.filter(x=>x.kind==='remote-highland-loop').length,1,map.id);
  assert.equal(p.remoteTrailNetwork.lookoutAccessPathCount,8,map.id);
  assert.equal(p.ribbons.filter(x=>x.kind==='remote-lookout-access').length,8,map.id);
  assert.equal(p.roads.filter(x=>x.kind==='remote-lookout-access').length,8,map.id);
  assert.equal(p.ribbons.filter(x=>x.kind==='settlement-main-street').length,8,map.id);
  assert.equal(p.ribbons.filter(x=>x.kind==='settlement-gateway').length,32,map.id);
  const loopCorners=new Set(p.outerSettlementRoads.paths.filter(x=>x.kind==='outer-settlement-loop').flatMap(x=>x.points.map(point=>point.join(','))));
  assert.ok(p.settlementFabric.paths.filter(x=>x.kind==='settlement-gateway').every(path=>loopCorners.has(path.points.at(-1).join(','))),map.id+' settlement gateways must terminate on the existing perimeter loop');
  assert.equal(p.districts.filter(x=>['residential','market','workshop','farmstead'].includes(x.kind)).length,32,map.id);
  assert.ok(p.roads.every(x=>[x.x,x.z,x.yaw,x.length,x.width].every(Number.isFinite)),map.id);
 }
});
