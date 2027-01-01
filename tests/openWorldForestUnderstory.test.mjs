import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOpenWorldForestUnderstoryPlan} from '../src/openWorldForestUnderstory.js';

const trees=Array.from({length:48},(_,i)=>({x:Math.cos(i*.7)*90,z:Math.sin(i*.7)*90,y:0,scale:.9+(i%3)*.1}));
const roads=[{x:0,z:0,length:220,width:9,yaw:0}];
const districts=[{x:170,z:170,radius:32}];

test('forest understory placement is deterministic and produces canopy-associated clusters',()=>{
 const options={trees,roads,districts,seed:31,maxCount:400,extent:500};
 const a=createOpenWorldForestUnderstoryPlan(options),b=createOpenWorldForestUnderstoryPlan(options);
 assert.deepEqual(a,b);assert.ok(a.count>0);assert.ok(a.count<=400);
 assert.ok(a.meanCanopyCover>.08&&a.meanCanopyCover<=1);
 assert.ok(a.ferns.every(p=>p.canopyCover>=.08&&p.canopyCover<=1));
});
test('forest understory respects road and district clearance and plant spacing',()=>{
 const plan=createOpenWorldForestUnderstoryPlan({trees,roads,districts,seed:12,maxCount:500,extent:500});
 for(const plant of plan.ferns){
  const road=roads[0],dx=plant.x-road.x,dz=plant.z-road.z;
  const along=Math.abs(Math.sin(road.yaw)*dx+Math.cos(road.yaw)*dz);
  const lateral=Math.abs(Math.cos(road.yaw)*dx-Math.sin(road.yaw)*dz);
  const outside=Math.max(0,along-road.length/2);
  assert.ok(Math.hypot(outside,Math.max(0,lateral-road.width/2))>=6-1e-8);
  assert.ok(Math.hypot(plant.x-districts[0].x,plant.z-districts[0].z)>=districts[0].radius+10-1e-8);
 }
 for(let i=0;i<plan.ferns.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(plan.ferns[i].x-plan.ferns[j].x,plan.ferns[i].z-plan.ferns[j].z)>=5.2-1e-8);
});
test('forest understory conforms to terrain and rejects steep or invalid samples',()=>{
 const heightAt=(x,z)=>.02*x+.01*z;
 const flat=createOpenWorldForestUnderstoryPlan({trees,seed:8,maxCount:200,extent:500,heightAt,maxSlope:.1});
 assert.ok(flat.ferns.length>0);
 for(const plant of flat.ferns){assert.ok(Math.abs(plant.y-heightAt(plant.x,plant.z))<1e-9);assert.ok(Math.abs(plant.slope-Math.hypot(.02,.01))<1e-9);}
 const steep=createOpenWorldForestUnderstoryPlan({trees,seed:8,maxCount:200,extent:500,heightAt:(x)=>x*.5,maxSlope:.1});
 assert.equal(steep.count,0);assert.ok(steep.slopeRejectedCount>0);
 const invalid=createOpenWorldForestUnderstoryPlan({trees,seed:8,maxCount:200,extent:500,heightAt:()=>NaN});
 assert.equal(invalid.count,0);assert.ok(invalid.invalidHeightSampleCount>0);
});
test('forest understory safely handles empty trees and validates controls',()=>{
 assert.equal(createOpenWorldForestUnderstoryPlan({trees:[]}).count,0);
 assert.throws(()=>createOpenWorldForestUnderstoryPlan({trees:null}),TypeError);
 assert.throws(()=>createOpenWorldForestUnderstoryPlan({maxCount:6001}),RangeError);
 assert.throws(()=>createOpenWorldForestUnderstoryPlan({samplesPerTree:0}),RangeError);
 assert.throws(()=>createOpenWorldForestUnderstoryPlan({groveStrength:1.2}),RangeError);
 assert.throws(()=>createOpenWorldForestUnderstoryPlan({heightAt:3}),RangeError);
});
test('plant positions are bounded by the configured regional extent',()=>{
 const plan=createOpenWorldForestUnderstoryPlan({trees,seed:44,maxCount:300,extent:220});
 assert.ok(plan.ferns.every(p=>Math.abs(p.x)<=220&&Math.abs(p.z)<=220));
});

test('forest understory remains in the real scene instancing and visibility pipeline',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/createOpenWorldForestUnderstoryPlan/);
 assert.match(source,/trees:landscape\.trees/);
 assert.match(source,/partitionOpenWorldInstances\(forestUnderstory\.ferns/);
 assert.match(source,/new THREE\.InstancedMesh\(fernGeometry,fernMaterial/);
 assert.match(source,/addOpenWorldVegetationBatch\(ferns,cell/);
});
test('zero fern budget produces no plants',()=>{
 assert.equal(createOpenWorldForestUnderstoryPlan({trees,seed:9,maxCount:0,extent:500}).count,0);
});
