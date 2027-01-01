import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementFurniturePlan} from '../src/openWorldSettlementFurniture.js';
const paths=[
 {settlementId:'village-1',kind:'settlement-main-street',width:8.4,points:[[-180,0],[180,0]]},
 {settlementId:'village-1',kind:'settlement-cross-street',width:8.4,points:[[0,-180],[0,180]]},
 {settlementId:'village-2',kind:'settlement-main-street',width:8.4,points:[[400,0],[700,0]]}
];
test('plans deterministic paired benches and bins on settlement pavements',()=>{
 const a=createOpenWorldSettlementFurniturePlan(paths),b=createOpenWorldSettlementFurniturePlan(paths);
 assert.deepEqual(a,b);assert.ok(a.unitCount>0);
 assert.ok(a.units.every(u=>Math.abs(u.side)===1&&u.benchLength===1.8));
 assert.ok(a.units.every(u=>Number.isFinite(u.binX)&&Number.isFinite(u.binZ)));
 const main=a.units.filter(u=>u.settlementId==='village-1'&&u.kind==='settlement-main-street');
 for(let i=1;i<main.length;i++)assert.notEqual(main[i-1].side,main[i].side);
});
test('keeps furniture clear of junction approaches',()=>{
 const plan=createOpenWorldSettlementFurniturePlan(paths);
 const main=plan.units.filter(u=>u.settlementId==='village-1'&&u.kind==='settlement-main-street');
 assert.ok(main.every(u=>Math.abs(u.along-180)>=16));
});
test('places furniture within the pavement band',()=>{
 const plan=createOpenWorldSettlementFurniturePlan([paths[0]]);
 for(const unit of plan.units){
  const lateral=-unit.z*unit.side;
  assert.ok(lateral>4.2&&lateral<6.2);
 }
});
test('rejects invalid settings and bounds output',()=>{
 assert.throws(()=>createOpenWorldSettlementFurniturePlan(paths,{spacing:4}),RangeError);
 assert.throws(()=>createOpenWorldSettlementFurniturePlan(paths,{benchLength:4}),RangeError);
 const capped=createOpenWorldSettlementFurniturePlan(paths,{maxUnits:1});
 assert.equal(capped.unitCount,1);assert.equal(capped.truncated,true);
});
test('ignores malformed and too-short paths',()=>{
 const plan=createOpenWorldSettlementFurniturePlan([{settlementId:'x',width:8,points:[[0,0],[4,0]],kind:'x'}]);
 assert.equal(plan.unitCount,0);
});
