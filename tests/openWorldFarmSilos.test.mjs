import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmSiloPlan} from '../src/openWorldFarmSilos.js';
const buildings=[
 {kind:'farmstead',x:10,z:30,yaw:0,width:17,depth:22,height:8},
 {kind:'farmstead',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'workshop',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'farmstead',x:2,z:2,yaw:0,width:10,depth:10,height:4}
];
test('creates deterministic paired silos for supported farmsteads only',()=>{
 const a=createOpenWorldFarmSiloPlan(buildings);
 assert.deepEqual(a,createOpenWorldFarmSiloPlan(buildings));
 assert.equal(a.siloCount,4);assert.equal(a.farmsteadCount,2);
});
test('offsets paired silos behind and to either side of each farmstead',()=>{
 const [left,right,rotated]=createOpenWorldFarmSiloPlan(buildings).silos;
 assert.equal(left.buildingIndex,0);assert.equal(right.buildingIndex,0);
 assert.equal(left.x,right.x);assert.ok(left.z<right.z);assert.ok(left.x<10);
 assert.ok(rotated.yaw>1.5);
});
test('enforces farmstead caps and dimensions',()=>{
 assert.equal(createOpenWorldFarmSiloPlan([...buildings,...buildings],{maxFarmsteads:1}).siloCount,2);
 assert.throws(()=>createOpenWorldFarmSiloPlan(buildings,{maxFarmsteads:33}),RangeError);
 assert.throws(()=>createOpenWorldFarmSiloPlan(buildings,{bodyHeight:20}),RangeError);
});
test('ignores malformed and undersized records',()=>{
 assert.equal(createOpenWorldFarmSiloPlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).siloCount,0);
});
test('runtime builds instanced silo bodies and roofs inside streamed architecture cells',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldFarmSiloPlan/);
 assert.ok(main.includes('new THREE.InstancedMesh(farmSiloBodyGeometry'));
 assert.match(main,/farmstead-grain-silo-conical-roofs/);
});
