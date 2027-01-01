import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmWaterTowerPlan} from '../src/openWorldFarmWaterTowers.js';
const buildings=[
 {kind:'farmstead',x:10,z:30,yaw:0,width:17,depth:22,height:8},
 {kind:'farmstead',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'workshop',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'farmstead',x:2,z:2,yaw:0,width:10,depth:10,height:4}
];
test('creates deterministic water towers for eligible farmsteads only',()=>{
 const a=createOpenWorldFarmWaterTowerPlan(buildings);
 assert.deepEqual(a,createOpenWorldFarmWaterTowerPlan(buildings));
 assert.equal(a.towerCount,2);assert.deepEqual(a.towers.map(t=>t.buildingIndex),[0,1]);
});
test('positions each tower off the building footprint and preserves orientation',()=>{
 const [a,b]=createOpenWorldFarmWaterTowerPlan(buildings).towers;
 assert.ok(Math.hypot(a.x-10,a.z-30)>9);
 assert.ok(b.yaw>1.5);assert.equal(a.supportHeight,8.4);
});
test('enforces count caps and physical dimensions',()=>{
 assert.equal(createOpenWorldFarmWaterTowerPlan([...buildings,...buildings],{maxFarmsteads:1}).towerCount,1);
 assert.throws(()=>createOpenWorldFarmWaterTowerPlan(buildings,{maxFarmsteads:33}),RangeError);
 assert.throws(()=>createOpenWorldFarmWaterTowerPlan(buildings,{supportHeight:14}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldFarmWaterTowerPlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).towerCount,0);
});
test('runtime uses instanced tank and roof geometry with structural supports',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldFarmWaterTowerPlan'));
 assert.ok(main.includes('new THREE.InstancedMesh(farmTowerTankGeometry'));
 assert.ok(main.includes('open-world-farmstead-water-tower-tanks'));
});
