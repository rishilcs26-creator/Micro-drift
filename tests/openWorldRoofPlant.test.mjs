import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoofPlantPlan} from '../src/openWorldRoofPlant.js';
const buildings=[
 {kind:'workshop',x:10,z:30,yaw:0,width:18,depth:22,height:9},
 {kind:'mechanic',x:-24,z:64,yaw:Math.PI/2,width:20,depth:18,height:8},
 {kind:'garage',x:70,z:-12,yaw:.4,width:16,depth:18,height:7},
 {kind:'market',x:0,z:0,yaw:0,width:20,depth:18,height:9},
 {kind:'workshop',x:2,z:2,yaw:0,width:10,depth:10,height:4}
];
test('creates deterministic roof plant for industrial service buildings only',()=>{
 const a=createOpenWorldRoofPlantPlan(buildings);
 assert.deepEqual(a,createOpenWorldRoofPlantPlan(buildings));
 assert.equal(a.buildingCount,3);
 assert.deepEqual(a.plants.map(p=>p.kind),['workshop','mechanic','garage']);
});
test('places paired HVAC units and an exhaust stack above each roof',()=>{
 const [a,b]=createOpenWorldRoofPlantPlan(buildings).plants;
 assert.equal(a.units.length,2);assert.equal(a.units[0].along,-3.6);
 assert.ok(a.roofY>9.7);assert.equal(a.exhaust.height,2.1);
 assert.ok(b.yaw>1.5);
});
test('respects count caps and validates settings',()=>{
 assert.equal(createOpenWorldRoofPlantPlan([...buildings,...buildings],{maxBuildings:1}).buildingCount,1);
 assert.throws(()=>createOpenWorldRoofPlantPlan(buildings,{maxBuildings:129}),RangeError);
 assert.throws(()=>createOpenWorldRoofPlantPlan(buildings,{unitHeight:3}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldRoofPlantPlan([null,{}, {kind:'garage',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).buildingCount,0);
});
test('runtime adds roof plant through streamed architecture static details',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldRoofPlantPlan/);
 assert.match(main,/roofPlantHousing/);assert.match(main,/roofPlantMetal/);
});
