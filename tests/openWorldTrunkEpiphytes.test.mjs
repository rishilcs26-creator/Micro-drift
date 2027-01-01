import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOpenWorldTrunkEpiphytePlan} from '../src/openWorldTrunkEpiphytes.js';
const trees=Array.from({length:700},(_,i)=>({x:Math.cos(i*.37)*180,y:i%7*.3,z:Math.sin(i*.37)*180,scale:.8+(i%5)*.12,rotation:i*.17,variant:i%3}));
test('trunk moss and lichen colonies are deterministic, bounded and destination-aware',()=>{
 const options={trees,destinationId:'watch',seed:391,maxCount:500,trunkHeight:9.1,trunkRadiusTop:.34,trunkRadiusBottom:.56};
 const a=createOpenWorldTrunkEpiphytePlan(options),b=createOpenWorldTrunkEpiphytePlan(options);
 assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=500);assert.ok(a.mossCount>0&&a.lichenCount>0);
 assert.equal(a.mossCount+a.lichenCount,a.count);
 assert.ok(a.colonies.every(c=>c.color>0&&c.treeIndex>=0&&c.treeIndex<trees.length&&c.heightFraction>=.14&&c.heightFraction<=.9));
});
test('colonies sit on the tapered trunk surface and preserve the source tree elevation',()=>{
 const p=createOpenWorldTrunkEpiphytePlan({trees,destinationId:'painter',seed:14,maxCount:800,trunkHeight:7.1,trunkRadiusTop:.29,trunkRadiusBottom:.48});
 for(const c of p.colonies){
  const tree=trees[c.treeIndex],r=(.48+(.29-.48)*c.heightFraction)*tree.scale+.012;
  assert.ok(Math.abs(c.x-(tree.x+Math.sin(c.yaw)*r))<1e-8);
  assert.ok(Math.abs(c.z-(tree.z+Math.cos(c.yaw)*r))<1e-8);
  assert.ok(Math.abs(c.y-(tree.y+7.1*tree.scale*c.heightFraction))<1e-8);
  assert.ok(c.scaleX>c.scaleZ&&c.scaleY>c.scaleZ);
 }
});
test('hard colony budget and malformed tree filtering are enforced',()=>{
 const malformed=[...trees,{x:1,y:NaN,z:2,scale:1,rotation:0},{x:2,y:0,z:3,scale:0,rotation:0}];
 const p=createOpenWorldTrunkEpiphytePlan({trees:malformed,maxCount:17,seed:3});
 assert.ok(p.count<=17);assert.equal(p.invalidTreeCount,2);
 assert.equal(createOpenWorldTrunkEpiphytePlan({trees:[],maxCount:0}).count,0);
 assert.throws(()=>createOpenWorldTrunkEpiphytePlan({maxCount:3201}),RangeError);
 assert.throws(()=>createOpenWorldTrunkEpiphytePlan({minHeight:.9,maxHeight:.2}),RangeError);
 assert.throws(()=>createOpenWorldTrunkEpiphytePlan({trunkHeight:0}),RangeError);
});
test('moss occupies lower sheltered trunk bands while lichen reaches higher bark zones',()=>{
 const p=createOpenWorldTrunkEpiphytePlan({trees,destinationId:'watch',seed:881,maxCount:1400,canopyShapes:['conifer','broadleaf','umbrella']});
 const moss=p.colonies.filter(c=>c.kind==='moss'),lichen=p.colonies.filter(c=>c.kind==='lichen');
 assert.ok(moss.length>0&&lichen.length>0);
 assert.ok(moss.every(c=>c.heightFraction>=.14&&c.heightFraction<=.62));
 assert.ok(lichen.every(c=>c.heightFraction>=.38&&c.heightFraction<=.9));
});
test('all eleven destination palettes produce finite moss and lichen variants',()=>{
 for(const id of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic']){
  const p=createOpenWorldTrunkEpiphytePlan({trees,destinationId:id,seed:23,maxCount:300});
  assert.ok(p.colonies.every(c=>Number.isFinite(c.x+c.y+c.z+c.yaw+c.scaleX+c.scaleY+c.scaleZ)&&c.color>0));
 }
});
test('runtime integrates streamed instanced trunk epiphytes with species trunk dimensions',async()=>{
 const s=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(s,/createOpenWorldTrunkEpiphytePlan/);
 assert.match(s,/open-world-tree-trunk-epiphytes/);
 assert.match(s,/partitionOpenWorldInstances\(trunkEpiphytes\.colonies/);
});
