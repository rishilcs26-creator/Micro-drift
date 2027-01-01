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
test('terrain-aware tree placements store sampled ground height and reject steep slopes',()=>{
 const heightAt=(x,z)=>.035*x+.02*z;
 const plan=createOpenWorldLandscapePlan({roads:[],districts:[],seed:19,treeCount:60,extent:700,heightAt,maxSlope:.1,slopeSampleSpacing:4});
 assert.equal(plan.heightConforming,true);assert.equal(plan.treeCount,60);assert.equal(plan.slopeRejectedCount,0);
 for(const tree of plan.trees){assert.ok(Math.abs(tree.y-heightAt(tree.x,tree.z))<1e-9);assert.ok(Math.abs(tree.slope-Math.hypot(.035,.02))<1e-9);}
});
test('terrain-aware forest rejects steep and invalid height samples without emitting invalid transforms',()=>{
 const steep=createOpenWorldLandscapePlan({roads:[],districts:[],seed:31,treeCount:100,extent:500,heightAt:(x)=>x*.5,maxSlope:.2});
 assert.equal(steep.treeCount,0);assert.ok(steep.slopeRejectedCount>0);
 const invalid=createOpenWorldLandscapePlan({roads:[],districts:[],seed:31,treeCount:100,extent:500,heightAt:()=>NaN});
 assert.equal(invalid.treeCount,0);assert.ok(invalid.invalidHeightSampleCount>0);
});
test('terrain-aware placement validates sampler and slope controls',()=>{
 assert.throws(()=>createOpenWorldLandscapePlan({heightAt:2}),TypeError);
 assert.throws(()=>createOpenWorldLandscapePlan({maxSlope:-1}),RangeError);
 assert.throws(()=>createOpenWorldLandscapePlan({slopeSampleSpacing:0}),RangeError);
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
