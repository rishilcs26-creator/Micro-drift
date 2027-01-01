import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createMountainRiparianPlan} from '../src/openWorldMountainRiparian.js';
import {sampleContinuousMountainBeltSurface} from '../src/openWorldMountainSurface.js';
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
 const plan=createMountainRiparianPlan({paths,terrainHeightAt:(x,z)=>1.5+x*.4,reedCount:80,shrubCount:30,maxSlope:10});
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

test('runtime wires riparian instances to the destination terrain sampler and regional batches',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/openWorldMountainRiparian\.js\?v=build-346-exact-riparian-facets-1/);
 assert.match(main,/createMountainRiparianPlan\(\{paths:streamPlan\.paths/);
 assert.match(main,/terrainSurfacePlan:mountainBelt/);
 assert.match(main,/open-world-mountain-riparian-sedges-/);
 assert.match(main,/open-world-mountain-riparian-shrubs-/);
});

test('riparian plants use exact rendered mountain facets for elevation and slope',()=>{
 const angularSegments=64,radialSegments=8,innerRadius=1,outerRadius=1000;
 const positions=Array.from({length:(radialSegments+1)*(angularSegments+1)},(_,i)=>{
  const r=Math.floor(i/(angularSegments+1)),a=i%(angularSegments+1);
  const radius=innerRadius+(outerRadius-innerRadius)*r/radialSegments,angle=a/angularSegments*Math.PI*2;
  return [Math.cos(angle)*radius,1.5+Math.sin(angle*3)*.08+radius*.0005,Math.sin(angle)*radius];
 }).flat();
 const terrainSurfacePlan={positions,angularSegments,radialSegments,innerRadius,outerRadius};
 const exactPaths=[{width:5,points:Array.from({length:18},(_,i)=>({x:180,y:1.5,z:100+i*12}))}];
 const plan=createMountainRiparianPlan({paths:exactPaths,terrainSurfacePlan,seed:71,reedCount:80,shrubCount:30,maxSlope:30});
 assert.ok(plan.bankVegetationCount>0);
 assert.equal(plan.invalidTerrainSamples,0);
 for(const plant of [...plan.reeds,...plan.shrubs]){
  const surface=sampleContinuousMountainBeltSurface(terrainSurfacePlan,plant.x,plant.z);
  assert.ok(surface);
  assert.ok(Math.abs(plant.y-surface.height)<1e-12);
  assert.ok(surface.slope<=30);
 }
});
