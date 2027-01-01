import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldLoadingDockPlan} from '../src/openWorldLoadingDocks.js';
const buildings=[
 {kind:'workshop',x:10,z:30,yaw:0,width:18,depth:22,height:9},
 {kind:'mechanic',x:-24,z:64,yaw:Math.PI/2,width:20,depth:18,height:8},
 {kind:'market',x:0,z:0,yaw:0,width:20,depth:18,height:9},
 {kind:'workshop',x:2,z:2,yaw:0,width:10,depth:10,height:4}
];
test('creates deterministic docks for supported service buildings only',()=>{
 const a=createOpenWorldLoadingDockPlan(buildings);
 assert.deepEqual(a,createOpenWorldLoadingDockPlan(buildings));
 assert.equal(a.dockCount,2);assert.deepEqual(a.docks.map(d=>d.kind),['workshop','mechanic']);
});
test('aligns platform, ramp and bumpers to the facade',()=>{
 const [a,b]=createOpenWorldLoadingDockPlan(buildings).docks;
 assert.ok(Math.abs(a.width-12.96)<1e-9);assert.ok(Math.abs(a.frontOffset-12.2)<1e-9);
 assert.ok(a.rampPitch<0);assert.ok(a.bumperOffset>0);
 assert.ok(b.yaw>1.5);
});
test('enforces fixture caps and configuration bounds',()=>{
 assert.equal(createOpenWorldLoadingDockPlan([...buildings,...buildings],{maxDocks:1}).dockCount,1);
 assert.throws(()=>createOpenWorldLoadingDockPlan(buildings,{maxDocks:129}),RangeError);
 assert.throws(()=>createOpenWorldLoadingDockPlan(buildings,{platformHeight:2}),RangeError);
});
test('ignores malformed and undersized records',()=>{
 assert.equal(createOpenWorldLoadingDockPlan([null,{}, {kind:'mechanic',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).dockCount,0);
});
test('runtime integrates dock platforms and safety markings into streamed static details',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldLoadingDockPlan/);
 assert.match(main,/loadingDockConcrete/);assert.match(main,/loadingDockSafety/);
});
