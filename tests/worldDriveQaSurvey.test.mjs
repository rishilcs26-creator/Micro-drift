import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldDriveQaSurveyPlan} from '../src/worldDriveQaSurvey.js';

test('world survey grid covers the full square with deterministic serpentine adjacency',()=>{
 const plan=createWorldDriveQaSurveyPlan({extent:5000,spacing:250});
 assert.equal(plan.columns,41);assert.equal(plan.sampleCount,1681);
 const points=Array.from({length:plan.sampleCount},(_,index)=>plan.pointAt(index));
 assert.deepEqual(points[0],{index:0,row:0,col:0,x:-5000,z:-5000,cell:'0:0'});
 assert.equal(points.at(-1).cell,'40:40');
 for(let i=1;i<points.length;i++)assert.equal(Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z),250);
 assert.equal(new Set(points.map(point=>point.cell)).size,1681);
});

test('world survey reports finite biome height, local grade and surface classification',()=>{
 const plan=createWorldDriveQaSurveyPlan({extent:100,spacing:20,gradientSpacing:10,heightAt:(x,z)=>x*.1+z*.2,surfaceAt:()=> 'grass'});
 const sample=plan.sample(60);
 assert.equal(sample.kind,'biome-envelope');
 assert.equal(sample.heightEstimate,0);
 assert.ok(Math.abs(sample.gradeEstimate-Math.sqrt(.05))<1e-10);
 assert.equal(sample.surface,'grass');
});

test('world survey rejects invalid grids, indices and non-finite terrain data',()=>{
 assert.throws(()=>createWorldDriveQaSurveyPlan({extent:100,spacing:30}),/invalid/);
 assert.throws(()=>createWorldDriveQaSurveyPlan({heightAt:1}),/invalid/);
 const plan=createWorldDriveQaSurveyPlan({extent:100,spacing:20,heightAt:()=>NaN});
 assert.throws(()=>plan.sample(0),/non-finite/);
 assert.throws(()=>plan.pointAt(plan.sampleCount),/outside the grid/);
});


test('world survey compares rendered macro height with surface-aware tyre ground contact',()=>{
 const plan=createWorldDriveQaSurveyPlan({extent:100,spacing:20,gradientSpacing:10,heightAt:(x,z)=>x*.1+z*.2,groundContactHeightAt:(x,z)=>x*.1+z*.2+.35,heightSourceAt:()=> 'rendered-ground-contact',surfaceAt:()=> 'mud'});
 const sample=plan.sample(60);
 assert.equal(sample.heightEstimate,0);assert.equal(sample.groundContactHeightEstimate,.35);assert.equal(sample.heightSource,'rendered-ground-contact');assert.equal(sample.surface,'mud');
});

test('world survey rejects non-finite tyre contact and invalid height-source labels',()=>{
 const nonFinite=createWorldDriveQaSurveyPlan({extent:100,spacing:20,heightAt:()=>1,groundContactHeightAt:()=>NaN});
 assert.throws(()=>nonFinite.sample(0),/non-finite/);
 const invalidSource=createWorldDriveQaSurveyPlan({extent:100,spacing:20,heightSourceAt:()=>''});
 assert.throws(()=>invalidSource.sample(0),/height source/);
});
