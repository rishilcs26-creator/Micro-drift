import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmBarnFacadePlan} from '../src/openWorldFarmBarnFacades.js';
const buildings=[
 {kind:'farmstead',x:10,z:30,yaw:0,width:17,depth:22,height:8},
 {kind:'farmstead',x:-24,z:64,yaw:Math.PI/2,width:19,depth:20,height:9},
 {kind:'workshop',x:0,z:0,yaw:0,width:18,depth:22,height:9},
 {kind:'farmstead',x:2,z:2,yaw:0,width:8,depth:8,height:4}
];
test('creates deterministic barn facade plans for eligible farmsteads only',()=>{
 const a=createOpenWorldFarmBarnFacadePlan(buildings);
 assert.deepEqual(a,createOpenWorldFarmBarnFacadePlan(buildings));
 assert.equal(a.facadeCount,2);assert.deepEqual(a.facades.map(f=>f.buildingIndex),[0,1]);
});
test('plans double doors, timber planks, loft vent and lanterns with facade orientation',()=>{
 const [a,b]=createOpenWorldFarmBarnFacadePlan(buildings).facades;
 assert.equal(a.doorWidth,8);assert.ok(a.doorHeight>3);assert.equal(a.planksPerLeaf,6);
 assert.ok(a.ventWidth>2);assert.ok(a.louverCount>=5);assert.ok(b.yaw>1.5);
});
test('enforces count and detail bounds',()=>{
 assert.equal(createOpenWorldFarmBarnFacadePlan([...buildings,...buildings],{maxFarmsteads:1}).facadeCount,1);
 assert.throws(()=>createOpenWorldFarmBarnFacadePlan(buildings,{planksPerLeaf:12}),RangeError);
 assert.throws(()=>createOpenWorldFarmBarnFacadePlan(buildings,{louverCount:20}),RangeError);
});
test('ignores malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldFarmBarnFacadePlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:8,depth:8,height:4}]).facadeCount,0);
});
test('runtime integrates barn doors and loft vent details',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldFarmBarnFacadePlan'));
 assert.ok(main.includes('barnDoorTimber'));assert.ok(main.includes('barnVentMetal'));
});
