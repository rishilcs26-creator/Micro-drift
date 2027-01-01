import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldLivestockPenPlan} from '../src/openWorldLivestockPens.js';
const buildings=[
 {kind:'farmstead',x:10,z:30,yaw:0,width:17,depth:22,height:8},
 {kind:'farmstead',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'workshop',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'farmstead',x:2,z:2,yaw:0,width:10,depth:10,height:4}
];
test('creates deterministic paddocks for eligible farmsteads only',()=>{
 const a=createOpenWorldLivestockPenPlan(buildings);
 assert.deepEqual(a,createOpenWorldLivestockPenPlan(buildings));
 assert.equal(a.penCount,2);assert.deepEqual(a.pens.map(p=>p.buildingIndex),[0,1]);
});
test('builds bounded rail courses, posts, a clear gate and trough',()=>{
 const [a,b]=createOpenWorldLivestockPenPlan(buildings).pens;
 assert.equal(a.railLevels.length,2);assert.ok(a.posts.length>=12);
 assert.ok(a.gateWidth>=3);assert.equal(a.trough.width,2.4);\n assert.ok(a.rails.filter(r=>r.aSide===a.depth*.5&&r.bSide===a.depth*.5).every(r=>Math.max(Math.abs(r.aAlong),Math.abs(r.bAlong))>=a.gateWidth*.5));
 assert.ok(b.yaw>1.5);
});
test('enforces count and dimensional bounds',()=>{
 assert.equal(createOpenWorldLivestockPenPlan([...buildings,...buildings],{maxFarmsteads:1}).penCount,1);
 assert.throws(()=>createOpenWorldLivestockPenPlan(buildings,{maxFarmsteads:33}),RangeError);
 assert.throws(()=>createOpenWorldLivestockPenPlan(buildings,{gateWidth:15}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldLivestockPenPlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).penCount,0);
});
test('runtime integrates static rail, post and trough details',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldLivestockPenPlan'));
 assert.ok(main.includes('farmPenRail'));assert.ok(main.includes('farmPenTrough'));
});
