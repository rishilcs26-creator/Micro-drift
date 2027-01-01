import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldHayStoragePlan} from '../src/openWorldHayStorage.js';
const buildings=[
 {kind:'farmstead',x:10,z:30,yaw:0,width:17,depth:22,height:8},
 {kind:'farmstead',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'workshop',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'farmstead',x:2,z:2,yaw:0,width:10,depth:10,height:4}
];
test('creates deterministic hay storage only for eligible farmsteads',()=>{
 const a=createOpenWorldHayStoragePlan(buildings);
 assert.deepEqual(a,createOpenWorldHayStoragePlan(buildings));
 assert.equal(a.farmsteadCount,2);assert.equal(a.baleCount,16);
 assert.ok(a.bales.every(b=>b.buildingIndex<2));
});
test('stacks bales in bounded rows with pads and inherited orientation',()=>{
 const p=createOpenWorldHayStoragePlan(buildings);
 assert.ok(p.bales.every(b=>b.padWidth>=2.8&&b.padDepth>0));
 assert.ok(p.bales.some(b=>b.y===0));assert.ok(p.bales.some(b=>b.y>.8));
 assert.ok(p.bales.some(b=>b.yaw>1.5));
});
test('enforces caps and dimensional settings',()=>{
 assert.equal(createOpenWorldHayStoragePlan([...buildings,...buildings],{maxFarmsteads:1}).farmsteadCount,1);
 assert.throws(()=>createOpenWorldHayStoragePlan(buildings,{stackCount:4}),RangeError);
 assert.throws(()=>createOpenWorldHayStoragePlan(buildings,{balesPerStack:7}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldHayStoragePlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).baleCount,0);
});
test('runtime batches bale geometry as an instanced mesh',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldHayStoragePlan'));
 assert.ok(main.includes("new THREE.InstancedMesh(hayBaleGeometry"));
 assert.ok(main.includes("open-world-farmstead-hay-bales"));
});
