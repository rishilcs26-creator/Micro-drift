import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementMarketStallPlan} from '../src/openWorldSettlementMarketStalls.js';
const paths=[
 {settlementId:'village-a',kind:'settlement-main-street',width:8.4,points:[[-220,0],[220,0]]},
 {settlementId:'village-a',kind:'settlement-main-street',width:8.4,points:[[0,-220],[0,220]]},
 {settlementId:'village-b',kind:'residential',width:7,points:[[500,0],[900,0]]}
];
test('plans deterministic market stalls beside settlement main streets',()=>{
 const a=createOpenWorldSettlementMarketStallPlan(paths),b=createOpenWorldSettlementMarketStallPlan(paths);
 assert.deepEqual(a,b);assert.ok(a.stallCount>0);
 assert.ok(a.stalls.every(s=>[s.x,s.z,s.yaw,s.width,s.depth].every(Number.isFinite)));
});
test('keeps stalls beyond pavement and gives each a clear frontage orientation',()=>{
 const p=createOpenWorldSettlementMarketStallPlan([paths[0]]);
 for(const s of p.stalls){assert.ok(Math.abs(s.z)>paths[0].width*.5+1.7+1);assert.ok(s.width>3&&s.canopyHeight>2.5);}
});
test('avoids junction approaches and maintains minimum stall spacing',()=>{
 const p=createOpenWorldSettlementMarketStallPlan(paths);
 for(const a of p.stalls)for(const b of p.stalls)if(a!==b&&a.settlementId===b.settlementId)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=50);
});
test('honours caps and rejects invalid configuration',()=>{
 assert.equal(createOpenWorldSettlementMarketStallPlan(paths,{maxStalls:1}).stallCount,1);
 assert.throws(()=>createOpenWorldSettlementMarketStallPlan(paths,{minSpacing:5}),RangeError);
 assert.throws(()=>createOpenWorldSettlementMarketStallPlan(paths,{maxStalls:81}),RangeError);
});
test('ignores non-market and malformed paths',()=>{
 const p=createOpenWorldSettlementMarketStallPlan([{settlementId:'x',kind:'residential',width:8,points:[[0,0],[300,0]]}]);
 assert.equal(p.stallCount,0);
});
test('runtime integrates and reports market stall geometry',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldSettlementMarketStallPlan/);assert.match(main,/settlementMarketStallReport/);assert.match(main,/settlementMarketCanopyMaterial/);
});
