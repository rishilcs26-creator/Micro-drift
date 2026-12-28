import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTerrainReliefPlan} from '../src/openWorldTerrainRelief.js';
import {createLandscapeApronPlan} from '../src/openWorldLandscapeApron.js';
import {createOpenWorldGeologyPlan} from '../src/openWorldGeology.js';
import {distanceToRoadEnvelope} from '../src/openWorldRoadSafety.js';

const roadAt=yaw=>({x:0,z:0,yaw,length:240,width:9.2});
const along=(road,t)=>({x:road.x+Math.sin(road.yaw)*t,z:road.z+Math.cos(road.yaw)*t});
const lateral=(road,t)=>({x:road.x+Math.cos(road.yaw)*t,z:road.z-Math.sin(road.yaw)*t});
function assertPlanClear(plan,roads,margin){
 const used=new Set(plan.indices);
 for(const i of used){
  const x=plan.positions[i*3],z=plan.positions[i*3+2];
  for(const road of roads)assert.ok(distanceToRoadEnvelope(x,z,road)>=margin-1e-5,`terrain vertex intrudes at ${x},${z} for yaw ${road.yaw}`);
 }
}
for(const yaw of [0,Math.PI/4,Math.PI/2,-Math.PI/3]){
 test(`road envelope follows actual Three.js road heading at yaw ${yaw.toFixed(3)}`,()=>{
  const road=roadAt(yaw),center=along(road,72),side=lateral(road,16);
  assert.ok(distanceToRoadEnvelope(center.x,center.z,road)<1e-8,'road centreline must be inside its own envelope');
  assert.ok(distanceToRoadEnvelope(side.x,side.z,road)>10,'perpendicular point must be outside the narrow road envelope');
 });
 test(`rolling relief keeps the road corridor clear at yaw ${yaw.toFixed(3)}`,()=>{
  const road=roadAt(yaw),plan=createOpenWorldTerrainReliefPlan({roads:[road],extent:320,segments:96,roadClearance:32});
  assertPlanClear(plan,[road],32);assert.ok(plan.triangleCount>0);
 });
 test(`kilometre apron keeps the road corridor clear at yaw ${yaw.toFixed(3)}`,()=>{
  const road=roadAt(yaw),plan=createLandscapeApronPlan({roads:[road],extent:700,segments:80,roadClearance:42});
  assertPlanClear(plan,[road],42);assert.ok(plan.triangleCount>0);
 });
}
test('terrain planners preserve clearance around intersecting road corridors',()=>{
 const roads=[roadAt(0),{x:0,z:0,yaw:Math.PI/2,length:180,width:9.2}];
 const relief=createOpenWorldTerrainReliefPlan({roads,extent:320,segments:96,roadClearance:32});
 const apron=createLandscapeApronPlan({roads,extent:700,segments:80,roadClearance:42});
 assertPlanClear(relief,roads,32);assertPlanClear(apron,roads,42);
});
test('boulders keep their full horizontal footprint outside asphalt',()=>{
 const road=roadAt(0),plan=createOpenWorldGeologyPlan({roads:[road],districts:[],seed:42,maxCount:144,extent:520});
 for(const rock of plan.rocks)assert.ok(distanceToRoadEnvelope(rock.x,rock.z,road)>=Math.hypot(rock.scaleX,rock.scaleZ)+8-1e-6);
});
