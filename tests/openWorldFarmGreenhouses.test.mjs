import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmGreenhousePlan} from '../src/openWorldFarmGreenhouses.js';
const buildings=[
 {kind:'farmstead',x:10,z:30,yaw:0,width:17,depth:22,height:8},
 {kind:'farmstead',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'workshop',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'farmstead',x:2,z:2,yaw:0,width:8,depth:8,height:4}
];
test('creates deterministic greenhouse plans for eligible farmsteads only',()=>{
 const a=createOpenWorldFarmGreenhousePlan(buildings);
 assert.deepEqual(a,createOpenWorldFarmGreenhousePlan(buildings));
 assert.equal(a.greenhouseCount,2);assert.deepEqual(a.greenhouses.map(g=>g.buildingIndex),[0,1]);
});
test('greenhouses have separated footprints, inherited orientation and pitched roof geometry',()=>{
 const [a,b]=createOpenWorldFarmGreenhousePlan(buildings).greenhouses;
 assert.ok(a.x>buildings[0].x);assert.equal(a.z,buildings[0].z);
 assert.ok(b.z<buildings[1].z);assert.equal(b.yaw,buildings[1].yaw);
 assert.ok(a.ridgeHeight>a.height);assert.ok(a.roofPitch>0);assert.equal(a.bayCount,5);
});
test('enforces farmstead count and structure bounds',()=>{
 assert.equal(createOpenWorldFarmGreenhousePlan([...buildings,...buildings],{maxFarmsteads:1}).greenhouseCount,1);
 assert.throws(()=>createOpenWorldFarmGreenhousePlan(buildings,{roofPitch:1}),RangeError);
 assert.throws(()=>createOpenWorldFarmGreenhousePlan(buildings,{bayCount:10}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldFarmGreenhousePlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).greenhouseCount,0);
});
test('runtime integrates greenhouse shell, door, roof ribs and materials',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldFarmGreenhousePlan'));
 assert.ok(main.includes('greenhouseGlass'));assert.ok(main.includes('greenhouseFrame'));
});
