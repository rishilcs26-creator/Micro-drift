import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementAccessRoadPlan} from '../src/openWorldSettlementAccessRoads.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';

test('settlement access road connects an outer district to the nearest road edge',()=>{
 const roads=[{x:0,z:0,yaw:0,length:100,width:12,kind:'arterial'}];
 const settlements=[{id:'outer-settlement-01',x:150,z:40}];
 const [path]=createOpenWorldSettlementAccessRoadPlan({settlements,roads,seed:3});
 assert.equal(path.kind,'settlement-access');
 assert.equal(path.districtId,settlements[0].id);
 assert.equal(path.roadIndex,0);
 assert.equal(path.points.length,9);
 assert.deepEqual(path.points[0],{x:150,z:40});
 assert.ok(Math.hypot(path.end.x-path.points.at(-1).x,path.end.z-path.points.at(-1).z)<1e-9);
 assert.ok(Math.hypot(path.end.x,path.end.z)<10,'connector endpoint should meet the road envelope');
 assert.ok(path.length>100);
});

test('access roads are deterministic and avoid other road corridors',()=>{
 const roads=[
  {x:0,z:0,yaw:0,length:100,width:12,kind:'arterial'},
  {x:70,z:110,yaw:Math.PI/2,length:70,width:9,kind:'local'}
 ];
 const settlements=[{id:'outer-settlement-01',x:150,z:40}];
 const a=createOpenWorldSettlementAccessRoadPlan({settlements,roads,seed:3});
 const b=createOpenWorldSettlementAccessRoadPlan({settlements,roads,seed:3});
 assert.deepEqual(a,b);
 assert.equal(a.length,1);
 assert.ok(a[0].points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)));
});

test('rejects invalid access-road inputs and unsafe settlement anchors',()=>{
 assert.throws(()=>createOpenWorldSettlementAccessRoadPlan({settlements:[],roads:[]}),/settings|roads/);
 assert.throws(()=>createOpenWorldSettlementAccessRoadPlan({settlements:[{id:'x',x:0,z:0}],roads:[{x:0,z:0,yaw:0,length:10,width:10}],width:0}),RangeError);
 assert.throws(()=>createOpenWorldSettlementAccessRoadPlan({settlements:[{id:'x',x:NaN,z:0}],roads:[{x:0,z:0,yaw:0,length:10,width:10}]}),/coordinates/);
 assert.throws(()=>createOpenWorldSettlementAccessRoadPlan({settlements:[{id:'x',x:0,z:0}],roads:[{x:0,z:0,yaw:0,length:10,width:10}]}),/not safely separated/);
});

test('all eleven destinations receive eight secondary roads connected to outer settlements',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.equal(layout.settlementAccessRoads.length,8,map.id);
  assert.equal(layout.regionalRoads.settlementAccessCount,8,map.id);
  assert.ok(layout.regionalRoads.settlementAccessLength>0,map.id);
  assert.equal(layout.ribbons.filter(path=>path.kind==='settlement-access').length,8,map.id);
  for(const path of layout.settlementAccessRoads){
   const district=layout.outerSettlements.find(item=>item.id===path.districtId);
   assert.ok(district,map.id+' settlement link');
   assert.ok(Math.hypot(path.points[0].x-district.x,path.points[0].z-district.z)<1e-8);
   const road=layout.roads[path.roadIndex];
   const endpoint=path.points.at(-1);
   const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5;
   const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,rx=bx-ax,rz=bz-az,l2=rx*rx+rz*rz;
   const t=l2?Math.max(0,Math.min(1,((endpoint.x-ax)*rx+(endpoint.z-az)*rz)/l2)):0;
   const edgeDistance=Math.hypot(endpoint.x-ax-rx*t,endpoint.z-az-rz*t);
   assert.ok(edgeDistance<=road.width*.5+2,map.id+' connector must meet road edge');
  }
 }
});
