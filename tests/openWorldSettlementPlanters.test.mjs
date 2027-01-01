import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createOpenWorldSettlementPlanterPlan} from '../src/openWorldSettlementPlanters.js';
const paths=[
 {settlementId:'village-1',kind:'settlement-main-street',width:8.4,points:[[-92,0],[92,0]]},
 {settlementId:'village-1',kind:'settlement-cross-street',width:8.4,points:[[-92,-34],[92,-34]]},
 {settlementId:'village-1',kind:'settlement-market-lane',width:8.4,points:[[0,-70],[0,70]]},
 {settlementId:'village-2',kind:'settlement-main-street',width:8.4,points:[[300,0],[500,0]]}
];
test('creates deterministic planted street fixtures within sidewalk bounds',()=>{
 const a=createOpenWorldSettlementPlanterPlan(paths),b=createOpenWorldSettlementPlanterPlan(paths);
 assert.deepEqual(a,b);assert.ok(a.planterCount>0);
 assert.ok(a.planters.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.width===.72&&p.length===1.35&&p.height===.42));
 const main=a.planters.filter(p=>p.kind==='settlement-main-street'&&p.settlementId==='village-1');
 assert.ok(main.every(p=>Math.abs(Math.abs(p.z)-5.05)<1e-8));
});
test('keeps planters clear of connected street junctions',()=>{
 const p=createOpenWorldSettlementPlanterPlan(paths);
 const main=p.planters.filter(x=>x.kind==='settlement-main-street'&&x.settlementId==='village-1');
 assert.ok(main.every(x=>Math.abs(x.along-92)>=24));
});
test('enforces output caps and validates planner settings',()=>{
 const capped=createOpenWorldSettlementPlanterPlan(paths,{maxPlanters:1});
 assert.equal(capped.planterCount,1);assert.equal(capped.truncated,true);
 assert.throws(()=>createOpenWorldSettlementPlanterPlan(paths,{spacing:20}),RangeError);
 assert.throws(()=>createOpenWorldSettlementPlanterPlan(paths,{maxPlanters:161}),RangeError);
});
test('ignores malformed paths and undersized segments',()=>{
 const p=createOpenWorldSettlementPlanterPlan([{settlementId:'x',width:8,points:[[0,0],[3,0]]},null]);
 assert.equal(p.planterCount,0);
});
test('renderer uses bounded instanced planter, soil and foliage batches',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldSettlementPlanterPlan/);
 assert.match(main,/settlementPlanterBodyBatch=new THREE\.InstancedMesh/);
 assert.match(main,/settlementPlanterSoilBatch=new THREE\.InstancedMesh/);
 assert.match(main,/settlementPlanterFoliageBatch=new THREE\.InstancedMesh/);
 assert.match(main,/settlementPlanterReport=/);
});
