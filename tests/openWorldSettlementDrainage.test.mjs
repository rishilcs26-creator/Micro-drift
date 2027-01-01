import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementDrainagePlan} from '../src/openWorldSettlementDrainage.js';
const paths=[
 {settlementId:'town',kind:'main',width:8.4,points:[[-180,0],[180,0]]},
 {settlementId:'town',kind:'cross',width:8.4,points:[[0,-180],[0,180]]},
 {settlementId:'hamlet',kind:'lane',width:7.5,points:[[400,0],[700,0]]}
];
test('drainage layout is deterministic and finite',()=>{
 const a=createOpenWorldSettlementDrainagePlan(paths),b=createOpenWorldSettlementDrainagePlan(paths);
 assert.deepEqual(a,b);assert.ok(a.grateCount>0);
 assert.ok(a.grates.every(g=>Number.isFinite(g.x)&&Number.isFinite(g.z)&&g.width===.72));
});
test('keeps drains outside carriageway within curbside band',()=>{
 const p=createOpenWorldSettlementDrainagePlan([paths[0]]);
 assert.ok(p.grates.every(g=>Math.abs(g.z)>4.2&&Math.abs(g.z)<6.3));
});
test('clears connected junction approaches',()=>{
 const p=createOpenWorldSettlementDrainagePlan(paths);
 const main=p.grates.filter(g=>g.settlementId==='town'&&g.sourceSegmentIndex===0&&g.side===1);
 assert.ok(main.every(g=>Math.abs(g.along-180)>=13));
});
test('enforces caps and rejects unsafe settings',()=>{
 const p=createOpenWorldSettlementDrainagePlan(paths,{maxGrates:1});
 assert.equal(p.grateCount,1);assert.equal(p.truncated,true);
 assert.throws(()=>createOpenWorldSettlementDrainagePlan(paths,{spacing:3}),RangeError);
 assert.throws(()=>createOpenWorldSettlementDrainagePlan(paths,{maxGrates:301}),RangeError);
});
test('ignores malformed and undersized street segments',()=>{
 const p=createOpenWorldSettlementDrainagePlan([{settlementId:'x',width:8,points:[[0,0],[3,0]]}]);
 assert.equal(p.grateCount,0);
});
test('runtime uses static grate geometry and reports placement',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldSettlementDrainagePlan/);assert.match(main,/settlementDrainageReport/);assert.match(main,/settlementDrainagePlateBatch=new THREE\.InstancedMesh/);assert.match(main,/settlementDrainageRibBatch=new THREE\.InstancedMesh/);assert.match(main,/settlementDrainagePlateBatch\.instanceMatrix\.needsUpdate=true/);assert.match(main,/settlementDrainageRibBatch\.instanceMatrix\.needsUpdate=true/);assert.doesNotMatch(main.slice(main.indexOf('const settlementDrainageMaterial='),main.indexOf('settlementDrainageReport=')),/addBox\(scene/);
});
