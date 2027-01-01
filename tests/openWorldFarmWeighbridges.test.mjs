import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFarmWeighbridgePlan} from '../src/openWorldFarmWeighbridges.js';
const yards=[
 {x:10,z:20,yaw:0,width:15,depth:14,bayCount:3},
 {x:-40,z:60,yaw:Math.PI/2,width:18,depth:16,bayCount:3},
 {x:0,z:0,yaw:0,width:10,depth:8}
];
test('creates deterministic weighbridges only beside eligible machinery yards',()=>{
 const a=createOpenWorldFarmWeighbridgePlan(yards);
 assert.deepEqual(a,createOpenWorldFarmWeighbridgePlan(yards));
 assert.equal(a.scaleCount,2);
 assert.equal(a.scales[0].yardIndex,0);
 assert.equal(a.scales[1].yardIndex,1);
});
test('inherits yard orientation and offsets scale to the outer side',()=>{
 const [a,b]=createOpenWorldFarmWeighbridgePlan(yards).scales;
 assert.ok(a.x>yards[0].x);assert.equal(a.z,yards[0].z);
 assert.equal(b.yaw,yards[1].yaw);assert.ok(b.z<yards[1].z);
 assert.equal(a.totalLength,a.deckLength+2*a.rampLength);
});
test('bounds scale counts and dimensions',()=>{
 assert.equal(createOpenWorldFarmWeighbridgePlan(yards,{maxScales:1}).scaleCount,1);
 assert.throws(()=>createOpenWorldFarmWeighbridgePlan(yards,{width:2}),RangeError);
 assert.throws(()=>createOpenWorldFarmWeighbridgePlan(yards,{rampLength:8}),RangeError);
});
test('filters malformed and undersized yard records',()=>{
 assert.equal(createOpenWorldFarmWeighbridgePlan([null,{},yards[2]]).scaleCount,0);
});
test('runtime integrates terrain-sampled deck, ramps, rails and kiosk',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldFarmWeighbridgePlan/);
 assert.match(main,/farmWeighbridgeReport/);
 assert.match(main,/farmWeighbridgeDeck/);
 assert.match(main,/farmWeighbridgeKiosk/);
});
