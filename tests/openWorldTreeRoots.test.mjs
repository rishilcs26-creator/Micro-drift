import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOpenWorldTreeRootPlan} from '../src/openWorldTreeRoots.js';
const trees=Array.from({length:180},(_,i)=>({x:Math.cos(i*.41)*130,y:2,z:Math.sin(i*.41)*130,scale:.9+(i%5)*.16,rotation:i*.13}));
test('root flare planning is deterministic, bounded and produces tapered radial segments',()=>{
 const options={trees,seed:91,destinationId:'watch',maxSegments:1600,trunkRadiusBottom:.48,heightAt:(x,z)=>.012*x+.018*z,maxSlope:.2};
 const a=createOpenWorldTreeRootPlan(options),b=createOpenWorldTreeRootPlan(options);
 assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=1600);
 assert.ok(a.segments.every(s=>s.length>.18&&s.radiusBottom>s.radiusTop&&s.radiusTop>0&&s.color>0));
 assert.ok(a.segments.every(s=>s.treeIndex>=0&&s.treeIndex<trees.length&&Number.isFinite(s.x+s.y+s.z+s.dx+s.dy+s.dz)));
});
test('root segments follow sampled terrain and retain their host tree ground anchor',()=>{
 const height=(x,z)=>.012*x+.018*z;
 const p=createOpenWorldTreeRootPlan({trees,seed:4,maxSegments:2000,heightAt:height,maxSlope:.2});
 for(const s of p.segments){
  const tree=trees[s.treeIndex],a={x:s.x-s.dx*.5,y:s.y-s.dy*.5,z:s.z-s.dz*.5},b={x:s.x+s.dx*.5,y:s.y+s.dy*.5,z:s.z+s.dz*.5};
  assert.ok(Math.abs(a.y-(height(a.x,a.z)+(s.segment===0?.035:.045)))<1e-7);
  assert.ok(Math.abs(b.y-(height(b.x,b.z)+(s.segment===0?.045:.025)))<1e-7);
  assert.ok(Math.abs(s.y-(a.y+b.y)*.5)<1e-8);
  assert.ok(Math.abs(tree.x)<=4300);
 }
});
test('steep and invalid terrain samples are rejected',()=>{
 const steep=createOpenWorldTreeRootPlan({trees,seed:7,maxSegments:3000,heightAt:x=>x*.8,maxSlope:.2});
 assert.equal(steep.count,0);assert.ok(steep.slopeRejectedCount>0);
 const invalid=createOpenWorldTreeRootPlan({trees,seed:7,maxSegments:3000,heightAt:()=>NaN});
 assert.equal(invalid.count,0);assert.ok(invalid.invalidHeightSampleCount>0);
});
test('district envelopes, scale threshold and hard output budget are enforced',()=>{
 const districts=[{x:0,z:0,radius:1000}];
 const blocked=createOpenWorldTreeRootPlan({trees,districts,seed:2,maxSegments:5000,heightAt:(x,z)=>0});
 assert.equal(blocked.count,0);assert.ok(blocked.districtRejectedCount>0);
 const small=trees.map(t=>({...t,scale:.5}));
 assert.equal(createOpenWorldTreeRootPlan({trees:small,minScale:.85}).count,0);
 const bounded=createOpenWorldTreeRootPlan({trees,seed:2,maxSegments:19,heightAt:(x,z)=>0});
 assert.ok(bounded.count<=19);assert.ok(bounded.truncatedCount>=0);
 assert.throws(()=>createOpenWorldTreeRootPlan({maxSegments:12001}),RangeError);
 assert.throws(()=>createOpenWorldTreeRootPlan({trunkRadiusBottom:0}),RangeError);
});
test('all eleven destination palettes produce finite root segments',()=>{
 for(const destinationId of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic']){
  const p=createOpenWorldTreeRootPlan({trees,destinationId,seed:17,maxSegments:300,heightAt:(x,z)=>0});
  assert.ok(p.segments.every(s=>s.color>0&&s.length>0));
 }
});
test('runtime integrates terrain-conforming root instances into streamed forest cells',async()=>{
 const s=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(s,/createOpenWorldTreeRootPlan/);
 assert.match(s,/open-world-tree-root-flares/);
 assert.match(s,/partitionOpenWorldInstances\(treeRoots\.segments/);
});
