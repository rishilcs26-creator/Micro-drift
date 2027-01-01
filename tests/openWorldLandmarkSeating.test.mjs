import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldLandmarkSeatingPlan} from '../src/openWorldLandmarkSeating.js';
const plazas=[
 {x:10,z:20,yaw:0,width:24,depth:18},
 {x:-40,z:80,yaw:Math.PI/2,width:20,depth:16},
 {x:0,z:0,yaw:1,width:6,depth:14}
];
test('creates deterministic paired benches for usable plazas',()=>{
 const a=createOpenWorldLandmarkSeatingPlan(plazas),b=createOpenWorldLandmarkSeatingPlan(plazas);
 assert.deepEqual(a,b);assert.equal(a.benchCount,4);
 assert.equal(a.benches[0].forecourtIndex,0);assert.equal(a.benches[1].forecourtIndex,0);
});
test('keeps seating inside plaza bounds and aligns with plaza rotation',()=>{
 const [a,b]=createOpenWorldLandmarkSeatingPlan(plazas).benches;
 for(const bench of [a,b]){
  const dx=bench.x-plazas[0].x,dz=bench.z-plazas[0].z;
  assert.ok(Math.abs(dx)<=plazas[0].width*.5);
  assert.ok(Math.abs(dz)<=plazas[0].depth*.5);
  assert.equal(bench.length,Math.min(4.2,Math.max(2.6,plazas[0].width*.2)));
 }
 assert.equal(a.yaw,-Math.PI/2);assert.equal(b.yaw,Math.PI/2);
});
test('enforces fixture caps, edge settings and malformed input safety',()=>{
 assert.equal(createOpenWorldLandmarkSeatingPlan(plazas,{maxBenches:1}).benchCount,1);
 assert.throws(()=>createOpenWorldLandmarkSeatingPlan(plazas,{maxBenches:161}),RangeError);
 assert.throws(()=>createOpenWorldLandmarkSeatingPlan(plazas,{edgeInset:0}),RangeError);
 assert.equal(createOpenWorldLandmarkSeatingPlan([{...plazas[0],x:NaN}]).benchCount,0);
});
test('runtime renders and reports planned public seating',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldLandmarkSeatingPlan/);
 assert.match(main,/landmarkSeatingWoodMaterial/);
 assert.match(main,/benchCount:landmarkSeating\.benchCount/);
});
