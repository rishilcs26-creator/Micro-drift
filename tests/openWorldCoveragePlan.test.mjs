import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldCoveragePlan} from '../src/openWorldCoveragePlan.js';

test('creates exactly 200 deterministic off-road coverage agents across the full 10 km map',()=>{
 const a=createOpenWorldCoveragePlan({agentCount:200,halfExtent:5000,gridColumns:15,gridRows:14,lanesPerCell:8,seed:37});
 const b=createOpenWorldCoveragePlan({agentCount:200,halfExtent:5000,gridColumns:15,gridRows:14,lanesPerCell:8,seed:37});
 assert.equal(a.length,200);
 assert.deepEqual(a.map(v=>({id:v.id,cellId:v.cellId,phase:v.phase,speed:v.speed})),b.map(v=>({id:v.id,cellId:v.cellId,phase:v.phase,speed:v.speed})));
 assert.equal(new Set(a.map(v=>v.cellId)).size,200,'all 200 agents must own distinct sectors');
 assert.ok(a.every(v=>v.path.length>=15&&v.length>4000&&v.laneOffset===0&&v.coverage));
 const xs=a.flatMap(v=>v.path.flatMap(s=>[s.x,s.x+Math.sin(s.yaw)*s.length]));
 const zs=a.flatMap(v=>v.path.flatMap(s=>[s.z,s.z+Math.cos(s.yaw)*s.length]));
 assert.ok(Math.min(...xs)<=-4970);
 assert.ok(Math.max(...xs)>=4970);
 assert.ok(Math.min(...zs)<=-4970);
 assert.ok(Math.max(...zs)>=4970);
 assert.ok(a.every(v=>v.area.minX>=-5000&&v.area.maxX<=5000&&v.area.minZ>=-5000&&v.area.maxZ<=5000));
 for(const vehicle of a){
  const turns=vehicle.path.slice(1).map((segment,index)=>Math.abs(Math.atan2(Math.sin(segment.yaw-vehicle.path[index].yaw),Math.cos(segment.yaw-vehicle.path[index].yaw))));
  assert.ok(Math.max(...turns)<=.41,'rounded U-turns must avoid abrupt steering-angle jumps');
  for(const segment of vehicle.path){
   const endX=segment.x+Math.sin(segment.yaw)*segment.length,endZ=segment.z+Math.cos(segment.yaw)*segment.length;
   assert.ok(segment.x>=vehicle.area.minX-1e-6&&segment.x<=vehicle.area.maxX+1e-6);
   assert.ok(segment.z>=vehicle.area.minZ-1e-6&&segment.z<=vehicle.area.maxZ+1e-6);
   assert.ok(endX>=vehicle.area.minX-1e-6&&endX<=vehicle.area.maxX+1e-6);
   assert.ok(endZ>=vehicle.area.minZ-1e-6&&endZ<=vehicle.area.maxZ+1e-6);
  }
 }
});

test('coverage plan is independent of road ribbons and includes parallel sweeps inside each map tile',()=>{
 const plan=createOpenWorldCoveragePlan({agentCount:196,gridColumns:14,lanesPerCell:8});
 const first=plan[0];
 assert.equal(first.cellX,0);
 assert.equal(first.cellZ,0);
 assert.equal(first.path.length,64);
 const longSweeps=first.path.filter(segment=>segment.length>100);
 assert.equal(longSweeps.length,8,'each cell should receive eight long parallel sweeps');
 assert.ok(first.path.every(segment=>Number.isFinite(segment.yaw)));
 const laneZ=first.path.filter(segment=>segment.length>100).map(segment=>segment.z);
 assert.equal(laneZ.length,8);
 assert.equal(new Set(laneZ).size,8);
 assert.ok(plan.every(v=>v.cellId>=0&&v.cellId<196));
});

test('rejects unsafe map and fleet settings',()=>{
 assert.throws(()=>createOpenWorldCoveragePlan({agentCount:201}),/fleet settings/);
 assert.throws(()=>createOpenWorldCoveragePlan({halfExtent:20}),/dimensions/);
 assert.throws(()=>createOpenWorldCoveragePlan({gridColumns:30}),/fleet settings/);
 assert.throws(()=>createOpenWorldCoveragePlan({gridRows:21}),/fleet settings/);
 assert.throws(()=>createOpenWorldCoveragePlan({lanesPerCell:1}),/fleet settings/);
});
