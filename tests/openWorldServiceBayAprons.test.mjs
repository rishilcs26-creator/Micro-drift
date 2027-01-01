import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldServiceBayApronPlan} from '../src/openWorldServiceBayAprons.js';
const buildings=[
 {kind:'workshop',x:12,z:24,yaw:0,width:18,depth:22,height:9},
 {kind:'garage',x:-20,z:70,yaw:Math.PI/2,width:20,depth:18,height:8},
 {kind:'market',x:0,z:0,yaw:0,width:18,depth:16,height:9},
 {kind:'workshop',x:1,z:1,yaw:0,width:8,depth:8,height:4}
];
test('creates deterministic aprons for workshop and garage service bays only',()=>{
 const a=createOpenWorldServiceBayApronPlan(buildings);
 assert.deepEqual(a,createOpenWorldServiceBayApronPlan(buildings));
 assert.equal(a.apronCount,2);assert.deepEqual(a.aprons.map(x=>x.kind),['workshop','garage']);
});
test('keeps apron geometry dimensions and front offsets bounded',()=>{
 const [a,b]=createOpenWorldServiceBayApronPlan(buildings).aprons;
 assert.ok(Math.abs(a.width-15.08)<1e-9);assert.equal(a.depth,5.2);assert.equal(a.frontOffset,12.1);
 assert.ok(a.bollardOffset>a.guideOffset);assert.ok(b.yaw>1.5);
});
test('enforces caps and rejects invalid planner settings',()=>{
 assert.equal(createOpenWorldServiceBayApronPlan([...buildings,...buildings],{maxAprons:1}).apronCount,1);
 assert.throws(()=>createOpenWorldServiceBayApronPlan(buildings,{maxAprons:161}),RangeError);
 assert.throws(()=>createOpenWorldServiceBayApronPlan(buildings,{depth:2}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldServiceBayApronPlan([null,{}, {kind:'workshop',x:0,z:0,yaw:0,width:10,depth:10,height:4}]).apronCount,0);
});
test('runtime renders aprons through the streamed static detail batch',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldServiceBayApronPlan/);
 assert.match(main,/serviceApronConcrete/);assert.match(main,/serviceApronBollard/);
});
