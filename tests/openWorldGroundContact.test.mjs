import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOpenWorldGroundContactSampler} from '../src/openWorldGroundContact.js';
import {sampleTerrainHeight} from '../src/terrainContact.js';

test('ground contact combines authoritative macro height with the selected surface micro profile',()=>{
 const sampler=createOpenWorldGroundContactSampler({
  terrainHeightAt:(x,z)=>12+x*.01-z*.02,
  surfaceAt:()=> 'asphalt',
  isOpenWorld:()=>true
 });
 const x=31.5,z=-17.25;
 assert.equal(sampler(x,z),12+x*.01-z*.02+sampleTerrainHeight(x,z,'asphalt'));
});

test('ground contact reads the current macro sampler after a destination rebuild',()=>{
 let heightAt=(x,z)=>4+x*.1;
 const sampler=createOpenWorldGroundContactSampler({terrainHeightAt:(x,z)=>heightAt(x,z),surfaceAt:()=> 'gravel',isOpenWorld:()=>true});
 const first=sampler(10,20);
 heightAt=(x,z)=>-7+z*.2;
 const second=sampler(10,20);
 assert.equal(first,4+10*.1+sampleTerrainHeight(10,20,'gravel'));
 assert.equal(second,-7+20*.2+sampleTerrainHeight(10,20,'gravel'));
 assert.notEqual(first,second);
});

test('classic race skips the open-world macro heightfield but retains surface micro contact',()=>{
 let macroCalls=0;
 const sampler=createOpenWorldGroundContactSampler({
  terrainHeightAt:()=>{macroCalls++;return 90;},
  surfaceAt:()=> 'paper',
  isOpenWorld:()=>false
 });
 assert.equal(sampler(5,9),sampleTerrainHeight(5,9,'paper'));
 assert.equal(macroCalls,0);
});

test('invalid coordinates return zero without querying mutable world callbacks',()=>{
 let calls=0;
 const sampler=createOpenWorldGroundContactSampler({terrainHeightAt:()=>{calls++;return 2;},surfaceAt:()=>{calls++;return 'mud';}});
 assert.equal(sampler(NaN,1),0);
 assert.equal(sampler(1,Infinity),0);
 assert.equal(calls,0);
});

test('non-finite macro heights fall back to zero while preserving local surface contact',()=>{
 const sampler=createOpenWorldGroundContactSampler({terrainHeightAt:()=>NaN,surfaceAt:()=> 'cloth',isOpenWorld:()=>true});
 assert.equal(sampler(3,-8),sampleTerrainHeight(3,-8,'cloth'));
});

test('production runtime wires the shared sampler into vehicle physics and keeps visual LOD on macro terrain',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const classic=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldGroundContactSampler\(\{/);
 assert.match(main,/isOpenWorld:\(\)=>activeGameMode==='openWorld'/);
 assert.match(main,/terrainHeightAt:sampleOpenWorldGroundHeight/);
 assert.match(main,/createRegionalTerrainLodPlan\(\{heightAt:apron\.heightAt/);
 assert.match(html,/build-577-ground-contact-sampler-1/);
 assert.match(classic,/build-577-ground-contact-sampler-1/);
});
