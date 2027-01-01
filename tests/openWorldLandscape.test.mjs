import test from 'node:test';
import assert from 'node:assert/strict';
import { createOpenWorldLandscapePlan, sampleOpenWorldGroveDensity } from '../src/openWorldLandscape.js';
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

test('grove density field is deterministic, bounded and spatially coherent',()=>{
 const sample=(x,z)=>sampleOpenWorldGroveDensity(x,z,{seed:73,scale:680,strength:.82});
 const values=[];
 for(let z=-1200;z<=1200;z+=120)for(let x=-1200;x<=1200;x+=120)values.push(sample(x,z));
 assert.ok(values.every(value=>Number.isFinite(value)&&value>=.08&&value<=1));
 assert.equal(sample(384,-912),sample(384,-912));
 const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
 const variance=values.reduce((sum,value)=>sum+(value-mean)**2,0)/values.length;
 assert.ok(mean>.35&&mean<.85);
 assert.ok(variance>.008,'grove field must produce meaningful density variation');
 assert.notEqual(sample(0,0),sample(900,900));
});
test('forest planner creates deterministic groves while preserving count and spacing bounds',()=>{
 const options={roads:[],districts:[],seed:88,treeCount:900,extent:4300,groveScale:680,groveStrength:.82};
 const a=createOpenWorldLandscapePlan(options),b=createOpenWorldLandscapePlan(options);
 assert.deepEqual(a,b);
 assert.equal(a.treeCount,900);
 assert.ok(a.groveRejectedCount>0);
 assert.ok(a.groveDensityMean>.35&&a.groveDensityMean<.85);
 for(let i=0;i<a.trees.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(a.trees[i].x-a.trees[j].x,a.trees[i].z-a.trees[j].z)>=24-1e-8);
});
test('grove strength zero preserves uniform candidate acceptance and settings are validated',()=>{
 const uniform=createOpenWorldLandscapePlan({roads:[],districts:[],seed:12,treeCount:80,extent:500,groveStrength:0});
 assert.equal(uniform.groveRejectedCount,0);
 assert.equal(uniform.groveDensityMean,1);
 assert.throws(()=>sampleOpenWorldGroveDensity(0,0,{scale:100}),RangeError);
 assert.throws(()=>createOpenWorldLandscapePlan({groveScale:100}),RangeError);
 assert.throws(()=>createOpenWorldLandscapePlan({groveStrength:1.1}),RangeError);
});
