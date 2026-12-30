import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldOuterSettlementPlan} from '../src/openWorldOuterSettlements.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';

const types=[
 {id:'service',name:'SERVICE',kind:'garage'},
 {id:'garden',name:'GARDEN',kind:'garden'},
 {id:'yard',name:'YARD',kind:'stunt'},
 {id:'tower',name:'TOWER',kind:'tower'}
];

test('outer settlement planner deterministically places one road-clear pocket at each regional node',()=>{
 const layout=buildOpenWorldGeometry(MAPS.desk);
 const first=createOpenWorldOuterSettlementPlan({outerNodes:layout.regionalRoads.outerNodes,roads:layout.roads,outerRadius:layout.regionalRoads.outerRadiusRaw,worldScale:8,seed:442,districtTypes:types});
 const second=createOpenWorldOuterSettlementPlan({outerNodes:layout.outerSettlements.map((_,i)=>({x:layout.regionalRoads.outerRadiusRaw*Math.cos(i*Math.PI/4),z:layout.regionalRoads.outerRadiusRaw*Math.sin(i*Math.PI/4)})),roads:layout.roads,outerRadius:layout.regionalRoads.outerRadiusRaw,worldScale:8,seed:442,districtTypes:types});
 assert.equal(first.length,8);
 assert.ok(first.every(d=>d.clearance>=120));
 assert.ok(first.every(d=>Math.hypot(d.x,d.z)>=3600&&Math.hypot(d.x,d.z)<=4300));
 assert.equal(new Set(first.map(d=>d.id)).size,8);
 assert.ok(first.every((d,i)=>first.slice(i+1).every(other=>Math.hypot(d.x-other.x,d.z-other.z)>=450)));
 assert.notDeepEqual(first,second,'different regional node phases must not collapse to the same settlement plan');
});

test('outer settlement planner rejects invalid road and district contracts',()=>{
 assert.throws(()=>createOpenWorldOuterSettlementPlan({outerNodes:[],roads:[],districtTypes:types}),/roads/);
 assert.throws(()=>createOpenWorldOuterSettlementPlan({outerNodes:[{x:0,z:0}],roads:[{x:0,z:0,yaw:0,length:10,width:10}],districtTypes:[]}),/district types/);
 assert.throws(()=>createOpenWorldOuterSettlementPlan({outerNodes:[{x:0,z:0}],roads:[{x:0,z:0,yaw:0,length:10,width:10}],districtTypes:types,worldScale:0}),/settings/);
 assert.throws(()=>createOpenWorldOuterSettlementPlan({outerNodes:[{x:NaN,z:0}],roads:[{x:0,z:0,yaw:0,length:10,width:10}],districtTypes:types}),/coordinates/);
});

test('every destination expands the four inner pockets into eight outer settlements',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.equal(layout.outerSettlements.length,8,map.id);
  assert.equal(layout.districts.length,12,map.id);
  assert.ok(layout.outerSettlements.every(d=>d.kind===types.find(t=>t.kind===d.kind)?.kind));
 }
});
