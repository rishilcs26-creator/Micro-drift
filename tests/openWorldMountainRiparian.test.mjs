import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainRiparianPlan} from '../src/openWorldMountainRiparian.js';
const paths=[{width:5,points:Array.from({length:18},(_,i)=>({x:0,y:.5,z:i*12}))}];
const flat=(x,z)=>1.5+Math.sin(x*.02)*.12+Math.cos(z*.015)*.08;
test('riparian sedges and shrubs are deterministic and terrain-conforming',()=>{
 const options={paths,seed:71,terrainHeightAt:flat,reedCount:120,shrubCount:45};
 const a=createMountainRiparianPlan(options),b=createMountainRiparianPlan(options);
 assert.deepEqual(a,b);
 assert.ok(a.reedCount>0);assert.ok(a.shrubCount>0);
 assert.equal(a.bankVegetationCount,a.reedCount+a.shrubCount);
 for(const plant of [...a.reeds,...a.shrubs])assert.ok(Math.abs(plant.y-flat(plant.x,plant.z))<1e-9);
});
test('steep banks are rejected',()=>{
 const plan=createMountainRiparianPlan({paths,terrainHeightAt:(x,z)=>z*2,reedCount:80,shrubCount:30,maxSlope:20});
 assert.equal(plan.reedCount,0);assert.equal(plan.shrubCount,0);
 assert.ok(plan.steepBankRejects>0);
});
test('road envelope clearance rejects streamside plants',()=>{
 const plan=createMountainRiparianPlan({paths,terrainHeightAt:flat,roadIndex:{isClear:()=>false},reedCount:40,shrubCount:20});
 assert.equal(plan.bankVegetationCount,0);assert.ok(plan.roadClearanceRejects>0);
});
test('invalid terrain samples are counted and never emitted',()=>{
 const plan=createMountainRiparianPlan({paths,terrainHeightAt:()=>NaN,reedCount:30,shrubCount:10});
 assert.equal(plan.bankVegetationCount,0);assert.ok(plan.invalidTerrainSamples>0);
});
test('invalid configuration is rejected',()=>{
 assert.throws(()=>createMountainRiparianPlan({paths,reedCount:601}),RangeError);
 assert.throws(()=>createMountainRiparianPlan({paths,maxSlope:0}),RangeError);
 assert.throws(()=>createMountainRiparianPlan({paths,terrainHeightAt:3}),RangeError);
});
