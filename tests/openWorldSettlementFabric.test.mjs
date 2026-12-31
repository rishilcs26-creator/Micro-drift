import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementFabric} from '../src/openWorldSettlementFabric.js';
const settlements=Array.from({length:8},(_,i)=>({id:'outer-'+i,name:'Outer '+i,x:Math.cos(i*Math.PI/4)*4400,z:Math.sin(i*Math.PI/4)*4400,ringIndex:i}));
test('eight outer settlements receive a connected local street fabric and four functional districts each',()=>{
 const a=createOpenWorldSettlementFabric({settlements,seed:582}),b=createOpenWorldSettlementFabric({settlements,seed:582});
 assert.deepEqual(a,b);assert.equal(a.settlementCount,8);assert.equal(a.districtCount,32);assert.equal(a.streetCount,32);
 assert.equal(a.paths.filter(p=>p.kind==='settlement-main-street').length,8);
 assert.equal(a.paths.filter(p=>p.kind==='settlement-cross-street').length,16);
 assert.equal(a.paths.filter(p=>p.kind==='settlement-market-lane').length,8);
 assert.deepEqual(new Set(a.districts.map(d=>d.kind)),new Set(['residential','market','workshop','farmstead']));
 assert.ok(a.roads.every(r=>r.width===8.4&&r.length>=8&&[r.x,r.z,r.yaw].every(Number.isFinite)));
 assert.ok(a.districts.every(d=>Number.isFinite(d.x)&&Number.isFinite(d.z)));
});
test('fabric changes deterministically with seed but preserves settlement identities',()=>{
 const a=createOpenWorldSettlementFabric({settlements,seed:1}),b=createOpenWorldSettlementFabric({settlements,seed:2});
 assert.notDeepEqual(a.paths,b.paths);
 assert.deepEqual(a.districts.map(d=>d.id),b.districts.map(d=>d.id));
});
test('invalid settlement count and unsafe street dimensions are rejected',()=>{
 assert.throws(()=>createOpenWorldSettlementFabric({settlements:settlements.slice(1)}),RangeError);
 assert.throws(()=>createOpenWorldSettlementFabric({settlements,roadWidth:20}),RangeError);
 assert.throws(()=>createOpenWorldSettlementFabric({settlements,blockInset:80}),RangeError);
});

import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
test('all eleven destinations integrate complete outer settlement streets and mixed-use district fabric',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.equal(layout.settlementFabric.settlementCount,8,map.id+' settlement count');
  assert.equal(layout.settlementFabric.districtCount,32,map.id+' mixed-use district count');
  assert.equal(layout.settlementFabric.streetCount,32,map.id+' local street count');
  assert.equal(layout.districts.filter(d=>['residential','market','workshop','farmstead'].includes(d.kind)).length,32,map.id+' district placements');
  assert.equal(layout.ribbons.filter(p=>p.kind==='settlement-main-street').length,8,map.id+' main streets');
  assert.ok(layout.roads.filter(r=>r.kind==='settlement-cross-street').length>=16,map.id+' cross streets');
  assert.ok(layout.roads.some(r=>r.kind==='settlement-market-lane'),map.id+' market lanes');
  assert.ok(layout.roads.every(r=>[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)),map.id+' finite roads');
 }
});
