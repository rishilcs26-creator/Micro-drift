import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementSignPlan} from '../src/openWorldSettlementSigns.js';
const paths=[
 {settlementId:'village-a',kind:'main',width:8.4,points:[[-180,0],[180,0]]},
 {settlementId:'village-a',kind:'cross',width:8.4,points:[[0,-180],[0,180]]},
 {settlementId:'village-b',kind:'main',width:8.4,points:[[400,0],[700,0]]}
];
test('plans deterministic grounded street signs on settlement pavement bands',()=>{
 const a=createOpenWorldSettlementSignPlan(paths),b=createOpenWorldSettlementSignPlan(paths);
 assert.deepEqual(a,b);assert.ok(a.signCount>0);
 for(const sign of a.signs){assert.ok(Number.isFinite(sign.x)&&Number.isFinite(sign.z));assert.equal(sign.boardWidth,1.35);assert.equal(sign.poleHeight,2.15);}
});
test('keeps signboards clear of connected street junctions',()=>{
 const plan=createOpenWorldSettlementSignPlan(paths);
 assert.ok(plan.signs.every(s=>Math.abs(s.along-180)>=19));
});
test('places signs within the pedestrian pavement band',()=>{
 const plan=createOpenWorldSettlementSignPlan([paths[0]]);
 for(const sign of plan.signs){assert.ok(-sign.z*sign.side>4.2);assert.ok(-sign.z*sign.side<6.2);}
});
test('caps output and rejects invalid configuration',()=>{
 const capped=createOpenWorldSettlementSignPlan(paths,{maxSigns:1});
 assert.equal(capped.signCount,1);assert.equal(capped.truncated,true);
 assert.throws(()=>createOpenWorldSettlementSignPlan(paths,{sidewalkWidth:0}),RangeError);
 assert.throws(()=>createOpenWorldSettlementSignPlan(paths,{maxSigns:121}),RangeError);
});
test('ignores malformed and undersized street paths',()=>{
 const p=createOpenWorldSettlementSignPlan([{settlementId:'x',width:8,points:[[0,0],[4,0]],kind:'main'}]);
 assert.equal(p.signCount,0);
});
test('runtime renders settlement signs through shared static box batches',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldSettlementSignPlan/);assert.match(main,/settlementSignBoardMaterial/);assert.match(main,/settlementSignsReport/);
});
