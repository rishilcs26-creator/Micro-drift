import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldServiceCanopyPlan} from '../src/openWorldServiceCanopies.js';
const buildings=[
 {kind:'workshop',x:10,z:30,yaw:0,width:18,depth:22,height:9},
 {kind:'mechanic',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'market',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'workshop',x:2,z:2,yaw:0,width:8,depth:8,height:4}
];
test('creates deterministic canopies for eligible service buildings only',()=>{
 const a=createOpenWorldServiceCanopyPlan(buildings);
 assert.deepEqual(a,createOpenWorldServiceCanopyPlan(buildings));
 assert.equal(a.canopyCount,2);assert.deepEqual(a.canopies.map(c=>c.buildingIndex),[0,1]);
});
test('canopies align to service facades and preserve width and roof clearance',()=>{
 const [a,b]=createOpenWorldServiceCanopyPlan(buildings).canopies;
 assert.ok(a.frontOffset>11);assert.ok(a.width<=13);assert.equal(a.roofHeight,5.2);
 assert.ok(b.yaw>1.5);assert.equal(a.ribCount,7);
});
test('enforces count and structural bounds',()=>{
 assert.equal(createOpenWorldServiceCanopyPlan([...buildings,...buildings],{maxCanopies:1}).canopyCount,1);
 assert.throws(()=>createOpenWorldServiceCanopyPlan(buildings,{ribCount:13}),RangeError);
 assert.throws(()=>createOpenWorldServiceCanopyPlan(buildings,{roofHeight:9}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldServiceCanopyPlan([null,{}, {kind:'workshop',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).canopyCount,0);
});
test('runtime integrates roof, fascia, columns and ribs',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldServiceCanopyPlan'));
 assert.ok(main.includes('serviceCanopyRoof'));assert.ok(main.includes('serviceCanopyFrame'));
});
