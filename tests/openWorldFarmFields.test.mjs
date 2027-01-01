import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmFieldPlan} from '../src/openWorldFarmFields.js';
const buildings=[
 {kind:'farmstead',x:10,z:30,yaw:0,width:17,depth:22,height:8},
 {kind:'farmstead',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'workshop',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'farmstead',x:2,z:2,yaw:0,width:8,depth:8,height:4}
];
test('creates deterministic cultivated fields for eligible farmsteads only',()=>{
 const a=createOpenWorldFarmFieldPlan(buildings);
 assert.deepEqual(a,createOpenWorldFarmFieldPlan(buildings));
 assert.equal(a.fieldCount,2);assert.equal(a.cropCount,80);
 assert.deepEqual(a.fields.map(f=>f.buildingIndex),[0,1]);
});
test('field lots are offset clear of building footprints and inherit rotation',()=>{
 const [a,b]=createOpenWorldFarmFieldPlan(buildings).fields;
 assert.ok(a.x<buildings[0].x&&a.z<buildings[0].z);
 assert.ok(b.yaw>1.5);assert.ok(Number.isFinite(b.x)&&Number.isFinite(b.z));
 assert.ok(a.rows.every(r=>r.plants.length===5&&r.length<a.depth));
});
test('respects field cap and validates row density',()=>{
 assert.equal(createOpenWorldFarmFieldPlan([...buildings,...buildings],{maxFields:1}).fieldCount,1);
 assert.throws(()=>createOpenWorldFarmFieldPlan(buildings,{rowCount:16}),RangeError);
 assert.throws(()=>createOpenWorldFarmFieldPlan(buildings,{plantsPerRow:10}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldFarmFieldPlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).fieldCount,0);
});
test('runtime integrates crop rows and field diagnostics',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldFarmFieldPlan'));
 assert.ok(main.includes('farmFieldCropTip'));assert.ok(main.includes('farmFieldReport'));
});
