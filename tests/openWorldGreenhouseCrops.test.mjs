import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldGreenhouseCropPlan} from '../src/openWorldGreenhouseCrops.js';
const greenhouses=[
 {x:10,z:30,yaw:0,width:8.4,depth:12.5,height:4.2},
 {x:-24,z:64,yaw:Math.PI/2,width:9,depth:14,height:4.5},
 {x:0,z:0,yaw:0,width:4,depth:6,height:2}
];
test('creates deterministic crop beds only for valid greenhouses',()=>{
 const a=createOpenWorldGreenhouseCropPlan(greenhouses);
 assert.deepEqual(a,createOpenWorldGreenhouseCropPlan(greenhouses));
 assert.equal(a.bedCount,6);assert.equal(a.plantCount,36);
 assert.deepEqual(a.beds.map(b=>b.greenhouseIndex),[0,0,0,1,1,1]);
});
test('crop beds fit greenhouse footprints with bounded repeated plants',()=>{
 const a=createOpenWorldGreenhouseCropPlan(greenhouses);
 assert.ok(a.beds.every(b=>b.width<greenhouses[b.greenhouseIndex].width));
 assert.ok(a.beds.every(b=>b.length<greenhouses[b.greenhouseIndex].depth));
 assert.ok(a.beds.every(b=>b.plants.length===6&&b.plants.every(p=>Math.abs(p.along)<b.length*.5)));
});
test('respects bed cap and validates crop density',()=>{
 assert.equal(createOpenWorldGreenhouseCropPlan([...greenhouses,...greenhouses],{maxBeds:2}).bedCount,2);
 assert.throws(()=>createOpenWorldGreenhouseCropPlan(greenhouses,{plantsPerRow:12}),RangeError);
 assert.throws(()=>createOpenWorldGreenhouseCropPlan(greenhouses,{rowsPerHouse:6}),RangeError);
});
test('ignores malformed and undersized greenhouse records',()=>{
 assert.equal(createOpenWorldGreenhouseCropPlan([null,{}, {x:0,z:0,yaw:0,width:4,depth:6,height:2}]).bedCount,0);
});
test('runtime integrates transparent glazing and greenhouse crop rows',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldGreenhouseCropPlan'));
 assert.ok(main.includes('opacity:1'));assert.ok(main.includes('transmission:.18'));assert.ok(main.includes('greenhouseCropLeaf'));
});
