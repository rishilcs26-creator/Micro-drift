import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmMachineryYardPlan} from '../src/openWorldFarmMachineryYards.js';
const buildings=[
 {kind:'farmstead',x:10,z:20,yaw:0,width:18,depth:22,height:9},
 {kind:'residential',x:0,z:0,yaw:0,width:16,depth:18,height:7},
 {kind:'farmstead',x:-40,z:60,yaw:Math.PI/2,width:20,depth:24,height:10}
];
test('creates deterministic machinery yards only for farmsteads',()=>{
 const a=createOpenWorldFarmMachineryYardPlan(buildings);
 assert.deepEqual(a,createOpenWorldFarmMachineryYardPlan(buildings));
 assert.equal(a.yardCount,2);
 assert.equal(a.bayCount,6);
 assert.ok(a.yards.every(y=>y.bays.length===3));
});
test('keeps yard beside building and inherits its orientation',()=>{
 const [first,rotated]=createOpenWorldFarmMachineryYardPlan(buildings).yards;
 assert.ok(first.x>buildings[0].x);
 assert.ok(first.z-buildings[0].z>=16);
 assert.equal(first.yaw,buildings[0].yaw);
 assert.equal(rotated.yaw,buildings[2].yaw);
 assert.ok(Math.hypot(first.x-buildings[0].x,first.z-buildings[0].z)>20);
 assert.ok(rotated.z<buildings[2].z);
});
test('enforces yard and bay bounds',()=>{
 assert.equal(createOpenWorldFarmMachineryYardPlan(buildings,{maxYards:1}).yardCount,1);
 assert.equal(createOpenWorldFarmMachineryYardPlan(buildings,{bayCount:2}).bayCount,4);
 assert.throws(()=>createOpenWorldFarmMachineryYardPlan(buildings,{width:10}),RangeError);
 assert.throws(()=>createOpenWorldFarmMachineryYardPlan(buildings,{bayCount:5}),RangeError);
});
test('filters malformed and undersized buildings',()=>{
 assert.equal(createOpenWorldFarmMachineryYardPlan([null,{}, {kind:'farmstead',x:0,z:0,yaw:0,width:10,depth:10,height:5}]).yardCount,0);
});
test('runtime integrates terrain-sampled machinery yard details',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldFarmMachineryYardPlan/);
 assert.match(main,/farmMachineryYardReport/);
 assert.match(main,/farmMachineryBayMarking/);
});

test('moves machinery hardstands clear of the same-side greenhouse and livestock footprint bands',()=>{
 const first=createOpenWorldFarmMachineryYardPlan(buildings).yards[0];
 // The along-axis offset separates the yard's 6 m half-depth from the greenhouse's 6.25 m half-depth.
 assert.ok(Math.abs(first.z-buildings[0].z)>6+6.25);
 // It also clears the livestock pen's along-axis offset and half-depth.
 assert.ok(Math.abs(first.z-(buildings[0].z-7.56))>6+6);
});
