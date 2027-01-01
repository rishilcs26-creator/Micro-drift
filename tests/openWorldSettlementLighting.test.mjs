import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementLightingPlan} from '../src/openWorldSettlementLighting.js';
const paths=[
 {settlementId:'village-1',kind:'settlement-main-street',width:8.4,points:[[-92,0],[92,0]]},
 {settlementId:'village-1',kind:'settlement-cross-street',width:8.4,points:[[0,-92],[0,92]]},
 {settlementId:'village-2',kind:'settlement-main-street',width:8.4,points:[[300,0],[500,0]]}
];
test('creates deterministic alternating lamps along settlement pavements',()=>{
 const a=createOpenWorldSettlementLightingPlan(paths),b=createOpenWorldSettlementLightingPlan(paths);
 assert.deepEqual(a,b);assert.ok(a.fixtureCount>0);
 assert.ok(a.fixtures.every(x=>x.poleHeight===5.2&&x.armLength===1.15&&Math.abs(x.side)===1));
 const first=a.fixtures.filter(x=>x.kind==='settlement-main-street'&&x.settlementId==='village-1');
 assert.ok(first.length>=2);assert.notEqual(first[0].side,first[1].side);
 assert.ok(first.every(x=>x.x>=-92&&x.x<=92));
});
test('maintains alternating sides after skipping junction approaches',()=>{
 const plan=createOpenWorldSettlementLightingPlan(paths);
 const main=plan.fixtures.filter(x=>x.settlementId==='village-1'&&x.kind==='settlement-main-street');
 assert.ok(main.length>=2);
 for(let i=1;i<main.length;i++)assert.notEqual(main[i-1].side,main[i].side);
 assert.ok(main.every(x=>Math.abs(x.along-92)>=12));
});
test('keeps poles in the pavement band outside the carriageway edge',()=>{
 const plan=createOpenWorldSettlementLightingPlan([paths[0]]);
 for(const lamp of plan.fixtures){
  const lateral=(lamp.z)*-1*lamp.side;
  assert.ok(lateral>4.2&&lateral<6.2);
  assert.ok(Number.isFinite(lamp.headX)&&Number.isFinite(lamp.headZ));
 }
});
test('rejects invalid settings and bounds fixture output',()=>{
 assert.throws(()=>createOpenWorldSettlementLightingPlan(paths,{spacing:2}),RangeError);
 assert.throws(()=>createOpenWorldSettlementLightingPlan(paths,{poleHeight:9}),RangeError);
 const capped=createOpenWorldSettlementLightingPlan(paths,{maxFixtures:2});
 assert.equal(capped.fixtureCount,2);assert.equal(capped.truncated,true);
});
test('ignores malformed and too-short street paths',()=>{
 const plan=createOpenWorldSettlementLightingPlan([{settlementId:'x',width:8,points:[[0,0],[4,0]],kind:'x'}]);
 assert.equal(plan.fixtureCount,0);
});
