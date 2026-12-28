import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpenWorldLandscapePlan } from '../src/openWorldLandscape.js';

const roads=[{x:0,z:0,length:220,width:9.2,yaw:0},{x:80,z:100,length:180,width:9.2,yaw:Math.PI/2}];
const districts=[{x:180,z:180,radius:38}];

test('landscape plan is deterministic for the same destination seed',()=>{
 const a=createOpenWorldLandscapePlan({roads,districts,seed:7,treeCount:80});
 const b=createOpenWorldLandscapePlan({roads,districts,seed:7,treeCount:80});
 assert.deepEqual(a,b);
});
test('tree placements remain outside the road safety buffer and POI clearances',()=>{
 const plan=createOpenWorldLandscapePlan({roads,districts,seed:12,treeCount:120});
 for(const tree of plan.trees){
  for(const road of roads){
   const dx=Math.sin(road.yaw)*road.length/2,dz=Math.cos(road.yaw)*road.length/2;
   const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz;
   const vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((tree.x-ax)*vx+(tree.z-az)*vz)/(vx*vx+vz*vz)));
   assert.ok(Math.hypot(tree.x-ax-vx*t,tree.z-az-vz*t)>=road.width/2+12-1e-8);
  }
  assert.ok(Math.hypot(tree.x-districts[0].x,tree.z-districts[0].z)>=38);
 }
});
test('landscape counts and ridge dimensions are bounded',()=>{
 const plan=createOpenWorldLandscapePlan({roads,districts,treeCount:40});
 assert.ok(plan.treeCount<=40);
 assert.equal(plan.ridges.length,48);
 assert.ok(plan.ridges.every(r=>r.radius>=1120&&r.height>=42&&r.height<=134));
});
test('invalid inputs are rejected safely',()=>{
 assert.throws(()=>createOpenWorldLandscapePlan({roads:null}),TypeError);
 assert.throws(()=>createOpenWorldLandscapePlan({treeCount:601}),RangeError);
 assert.throws(()=>createOpenWorldLandscapePlan({extent:20}),RangeError);
});
