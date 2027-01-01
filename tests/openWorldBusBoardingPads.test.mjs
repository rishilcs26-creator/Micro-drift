import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldBusBoardingPadPlan} from '../src/openWorldBusBoardingPads.js';
const shelters=[
 {x:20,z:40,yaw:0,side:1,roofWidth:4.4,roofDepth:2.1,poleHeight:2.9,settlementId:'a'},
 {x:-30,z:80,yaw:Math.PI/2,side:-1,roofWidth:4.8,roofDepth:2.4,poleHeight:3.1,settlementId:'b'},
 {x:0,z:0,yaw:0,roofWidth:2,roofDepth:1,poleHeight:2}
];
test('creates deterministic boarding pads paired only with valid shelters',()=>{
 const a=createOpenWorldBusBoardingPadPlan(shelters);
 assert.deepEqual(a,createOpenWorldBusBoardingPadPlan(shelters));
 assert.equal(a.padCount,2);assert.deepEqual(a.pads.map(p=>p.shelterIndex),[0,1]);
});
test('pads provide expanded platform footprint and tactile edge strip',()=>{
 const [a,b]=createOpenWorldBusBoardingPadPlan(shelters).pads;
 assert.ok(a.width>shelters[0].roofWidth);assert.ok(a.depth>shelters[0].roofDepth);
 assert.ok(Math.abs(a.tactileAcross)>0);assert.ok(Math.abs(a.tactileAcross)<a.width*.5);assert.ok(a.tactileDepth>0);assert.equal(a.ribCount,13);
 assert.ok(b.yaw>1.5);assert.ok(a.tactileAcross<0);assert.ok(b.tactileAcross>0);
});
test('respects caps and rejects invalid settings',()=>{
 assert.equal(createOpenWorldBusBoardingPadPlan([...shelters,...shelters],{maxPads:1}).padCount,1);
 assert.throws(()=>createOpenWorldBusBoardingPadPlan(shelters,{ribCount:30}),RangeError);
 assert.throws(()=>createOpenWorldBusBoardingPadPlan(shelters,{depthExtra:4}),RangeError);
});
test('ignores malformed and unsupported shelter records',()=>{
 assert.equal(createOpenWorldBusBoardingPadPlan([null,{}, {x:0,z:0,yaw:0,roofWidth:2,roofDepth:1,poleHeight:2}]).padCount,0);
});
test('runtime integrates concrete pads, tactile strips and diagnostics',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldBusBoardingPadPlan'));
 assert.ok(main.includes('boardingTactileMaterial'));assert.ok(main.includes('settlementBoardingPadReport'));
});
