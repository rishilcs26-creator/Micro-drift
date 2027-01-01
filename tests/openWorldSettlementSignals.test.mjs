import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementSignalPlan} from '../src/openWorldSettlementSignals.js';
const paths=[
 {settlementId:'village',kind:'settlement-main-street',width:8.4,points:[[-100,0],[100,0]]},
 {settlementId:'village',kind:'settlement-cross-street',width:8.4,points:[[0,-90],[0,90]]},
 {settlementId:'village',kind:'settlement-market-lane',width:8.4,points:[[50,-90],[50,90]]},
 {settlementId:'other',kind:'settlement-main-street',width:8,points:[[300,0],[500,0]]}
];
test('places paired signal heads and stop lines at connected main-street junctions',()=>{
 const plan=createOpenWorldSettlementSignalPlan(paths);
 assert.equal(plan.junctionCount,2);assert.equal(plan.signalCount,4);assert.equal(plan.stopLineCount,4);
 assert.deepEqual(plan,createOpenWorldSettlementSignalPlan(paths));
 assert.ok(plan.signals.every(s=>s.poleHeight===4.5&&Number.isFinite(s.yaw)));
 assert.ok(plan.stopLines.every(s=>s.width>7&&s.length===.22));
});
test('keeps signal poles outside the carriageway and caps junctions',()=>{
 const plan=createOpenWorldSettlementSignalPlan(paths,{maxJunctions:1});
 assert.equal(plan.junctionCount,1);assert.equal(plan.signalCount,2);assert.equal(plan.truncated,true);
 assert.ok(plan.signals.every(s=>Math.abs(s.x)>4||Math.abs(s.z)>4));
});
test('filters malformed paths and rejects invalid settings',()=>{
 assert.equal(createOpenWorldSettlementSignalPlan([null,{}, {settlementId:'x',kind:'settlement-main-street',width:8,points:[[0,0],[10,0]]}]).junctionCount,0);
 assert.throws(()=>createOpenWorldSettlementSignalPlan(paths,{poleHeight:2}),RangeError);
 assert.throws(()=>createOpenWorldSettlementSignalPlan(paths,{maxJunctions:200}),RangeError);
});
test('runtime integrates signal housings, lamps and stop-line markings',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldSettlementSignalPlan'));
 assert.ok(main.includes('settlementSignalRedMaterial'));assert.ok(main.includes('settlementSignalStopLineMaterial'));
 assert.ok(main.includes('settlementSignalReport'));
});
