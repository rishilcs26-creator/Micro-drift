import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRockLichenPlan} from '../src/openWorldRockLichen.js';
const rocks=[{x:12,y:3,z:8,scaleX:3,scaleY:1.4,scaleZ:2.5,tiltX:.1,tiltZ:-.2},{x:40,y:2,z:18,scaleX:4,scaleY:1.2,scaleZ:3,tiltX:0,tiltZ:.1}];
test('rock lichen colonies are deterministic, bounded and parented to exposed outcrops',()=>{
 const a=createOpenWorldRockLichenPlan({rocks,seed:19,maxCount:30}),b=createOpenWorldRockLichenPlan({rocks,seed:19,maxCount:30});
 assert.deepEqual(a,b);assert.ok(a.count>=4&&a.count<=10);
 for(const p of a.colonies){assert.ok(p.parentIndex>=0&&p.parentIndex<rocks.length);assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z));assert.ok(p.scaleY<p.scaleX&&p.scaleY<p.scaleZ);}
});
test('lichen sits on the transformed upper face rather than at the rock ground datum',()=>{
 const parent={x:0,y:2,z:0,scaleX:3,scaleY:1.5,scaleZ:2.5,tiltX:0,tiltZ:0,rotation:0};
 const plan=createOpenWorldRockLichenPlan({rocks:[parent],seed:7,maxCount:12});
 assert.ok(plan.colonies.length>0);
 for(const colony of plan.colonies){
  const localHeight=(colony.y-parent.y)/parent.scaleY-.72-.018;
  const radial=Math.hypot((colony.x-parent.x)/parent.scaleX,(colony.z-parent.z)/parent.scaleZ);
  const surfaceRadius=.67+((localHeight-.23)/(.47-.23))*(.38-.67);
  assert.ok(localHeight>=.29&&localHeight<=.29+.16*.58);
  assert.ok(radial>=surfaceRadius*.96&&radial<=surfaceRadius*.995);
 }
});

test('destination palettes, coverage and budgets are respected',()=>{
 const a=createOpenWorldRockLichenPlan({rocks,seed:2,destinationId:'watch',coverage:.2,maxCount:3});
 assert.equal(a.count,3);assert.ok(a.colonies.every(p=>[0x526f59,0x68806a,0x849078].includes(p.color)));
 const empty=createOpenWorldRockLichenPlan({rocks,maxCount:0});assert.equal(empty.count,0);
 assert.throws(()=>createOpenWorldRockLichenPlan({rocks:null}),TypeError);
 assert.throws(()=>createOpenWorldRockLichenPlan({coverage:2}),RangeError);
});
test('invalid rock records are ignored without non-finite colony transforms',()=>{
 const plan=createOpenWorldRockLichenPlan({rocks:[...rocks,{x:NaN,y:0,z:0,scaleX:1,scaleY:1,scaleZ:1}]});
 assert.ok(plan.colonies.every(p=>[p.x,p.y,p.z,p.scaleX,p.scaleY,p.scaleZ,p.rotation,p.tiltX,p.tiltZ].every(Number.isFinite)));
});

test('main scene streams rock lichen as instanced scenery batches',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldRockLichenPlan/);
 assert.match(main,/new THREE\.InstancedMesh\(lichenGeometry/);
 assert.match(main,/open-world-rock-lichen-/);
 assert.match(main,/addOpenWorldVegetationBatch\(mesh,cell/);
});


test('lichen colonies retain finite unit normals aligned to transformed rock faces',()=>{const plan=createOpenWorldRockLichenPlan({rocks,seed:23,maxCount:40});assert.ok(plan.count>0);for(const colony of plan.colonies){assert.ok([colony.normalX,colony.normalY,colony.normalZ].every(Number.isFinite));assert.ok(Math.abs(Math.hypot(colony.normalX,colony.normalY,colony.normalZ)-1)<1e-12);assert.ok(colony.normalY>0);}});
test('lichen instance orientation uses the stored rock-face normal',async()=>{const {readFile}=await import('node:fs/promises');const s=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(s,/lichenNormal\.set\(colony\.normalX,colony\.normalY,colony\.normalZ\)/);assert.match(s,/treeTransform\.quaternion\.setFromUnitVectors\(grassUp,lichenNormal\)/);assert.match(s,/treeTransform\.rotateY\(colony\.rotation\)/);});
