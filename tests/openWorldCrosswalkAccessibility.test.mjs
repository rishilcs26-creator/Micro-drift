import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldCrosswalkAccessibilityPlan} from '../src/openWorldCrosswalkAccessibility.js';
const stripes=Array.from({length:5},(_,i)=>({x:i*1.12,z:0,yaw:Math.PI/2,width:6.552,settlementId:'village'}));
const other=Array.from({length:5},(_,i)=>({x:80,z:30+i*1.12,yaw:0,width:7.02,settlementId:'hamlet'}));
test('pairs accessible ramp pads and tactile strips at each zebra crossing',()=>{
 const plan=createOpenWorldCrosswalkAccessibilityPlan([...stripes,...other]);
 assert.equal(plan.crossingCount,2);assert.equal(plan.rampCount,4);assert.equal(plan.tactileStripCount,4);
 assert.deepEqual(plan,createOpenWorldCrosswalkAccessibilityPlan([...stripes,...other]));
 assert.equal(plan.ramps[0].side,-1);assert.equal(plan.ramps[1].side,1);
 assert.ok(Math.abs(plan.ramps[0].x+plan.ramps[1].x)<1e-8);
 assert.ok(plan.ramps.every(r=>r.width===1.8&&r.depth===1.25&&Number.isFinite(r.yaw)));
});
test('filters malformed stripe records and enforces deterministic caps',()=>{
 const plan=createOpenWorldCrosswalkAccessibilityPlan([null,{},...stripes,...other],{maxCrossings:1});
 assert.equal(plan.crossingCount,1);assert.equal(plan.rampCount,2);assert.equal(plan.truncated,true);
 assert.throws(()=>createOpenWorldCrosswalkAccessibilityPlan(stripes,{rampWidth:4}),RangeError);
 assert.throws(()=>createOpenWorldCrosswalkAccessibilityPlan(stripes,{maxCrossings:401}),RangeError);
});
test('runtime consumes the planner and emits ramp and tactile geometry',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOpenWorldCrosswalkAccessibilityPlan'));
 assert.ok(main.includes('crosswalkRampMaterial'));assert.ok(main.includes('crosswalkTactileMaterial'));
 assert.ok(main.includes('crosswalkAccessibilityReport'));
});
