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
 assert.equal(plan.ridges.length,64);
 assert.ok(plan.ridges.every(r=>r.radius>=4050&&r.radius<=4750&&r.height>=42&&r.height<=134));
});
test('invalid inputs are rejected safely',()=>{
 assert.throws(()=>createOpenWorldLandscapePlan({roads:null}),TypeError);
 assert.throws(()=>createOpenWorldLandscapePlan({treeCount:10001}),RangeError);
 assert.throws(()=>createOpenWorldLandscapePlan({extent:20}),RangeError);
});

test('full-region forest candidates distribute across the map instead of clustering at one edge',()=>{
 const plan=createOpenWorldLandscapePlan({roads:[],districts:[],seed:44,treeCount:900,extent:4300});
 assert.equal(plan.treeCount,900);
 const quadrants=[0,0,0,0];
 for(const tree of plan.trees){
  const q=(tree.x>=0?1:0)+(tree.z>=0?2:0);quadrants[q]++;
 }
 assert.ok(Math.max(...plan.trees.map(t=>Math.abs(t.x)))>3000);
 assert.ok(Math.max(...plan.trees.map(t=>Math.abs(t.z)))>3000);
 assert.ok(quadrants.every(n=>n>100),'forest placements must occupy all four regional quadrants: '+quadrants.join(','));
 for(let i=0;i<plan.trees.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(plan.trees[i].x-plan.trees[j].x,plan.trees[i].z-plan.trees[j].z)>=24-1e-8);
});
