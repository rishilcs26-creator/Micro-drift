import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpenWorldLandscapePlan } from '../src/openWorldLandscape.js';
import { distanceToRoadEnvelope } from '../src/openWorldRoadSafety.js';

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
   assert.ok(distanceToRoadEnvelope(tree.x,tree.z,road)>=12-1e-8);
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
 assert.throws(()=>createOpenWorldLandscapePlan({treeCount:2401}),RangeError);
 assert.throws(()=>createOpenWorldLandscapePlan({extent:20}),RangeError);
});

test('expanded regional landscapes accept the 1,200-tree world budget',()=>{
 const plan=createOpenWorldLandscapePlan({roads,districts,seed:17,treeCount:1200,extent:1900});
 assert.equal(plan.treeCount,1200);
 assert.ok(plan.trees.every(t=>Math.abs(t.x)<=1900&&Math.abs(t.z)<=1900));
});
