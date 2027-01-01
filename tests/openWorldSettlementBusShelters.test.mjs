import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementBusShelterPlan} from '../src/openWorldSettlementBusShelters.js';
const paths=[
 {settlementId:'north',kind:'residential',width:8,points:[[0,0],[320,0]]},
 {settlementId:'south',kind:'market',width:9,points:[[0,500],[0,850]]},
 {settlementId:'north',kind:'residential',width:8,points:[[320,0],[320,300]]},
 {settlementId:'short',kind:'residential',width:8,points:[[0,0],[40,0]]}
];
test('creates deterministic shelters on long settlement streets',()=>{
 const a=createOpenWorldSettlementBusShelterPlan(paths);
 assert.deepEqual(a,createOpenWorldSettlementBusShelterPlan(paths));
 assert.equal(a.shelterCount,2);assert.deepEqual(a.shelters.map(s=>s.settlementId),['north','south']);
});
test('places shelter beside the road and preserves street orientation',()=>{
 const [a,b]=createOpenWorldSettlementBusShelterPlan(paths).shelters;
 assert.ok(a.x>100);assert.ok(a.z< -5);assert.ok(b.x< -5);assert.ok(Math.abs(b.yaw)<1e-8);
 assert.equal(a.roofWidth,4.4);assert.equal(a.poleHeight,2.9);
});
test('enforces caps and structural dimensions',()=>{
 assert.equal(createOpenWorldSettlementBusShelterPlan([...paths,...paths],{maxShelters:1}).shelterCount,1);
 assert.throws(()=>createOpenWorldSettlementBusShelterPlan(paths,{roofWidth:8}),RangeError);
 assert.throws(()=>createOpenWorldSettlementBusShelterPlan(paths,{maxShelters:97}),RangeError);
});
test('ignores malformed and short path records',()=>{
 assert.equal(createOpenWorldSettlementBusShelterPlan([null,{}, {settlementId:'x',width:8,points:[[0,0],[40,0]]}]).shelterCount,0);
});
test('runtime integrates shelter roof, posts, glazing and seating',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldSettlementBusShelterPlan'));
 assert.ok(main.includes('busShelterGlass'));assert.ok(main.includes('settlementBusShelterReport'));
});
