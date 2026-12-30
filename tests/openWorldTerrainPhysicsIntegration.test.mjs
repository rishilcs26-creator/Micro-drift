import test from 'node:test';
import {getOpenWorldBiomeProfile} from '../src/openWorldBiomeProfiles.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('player vehicle consumes the shared rendered terrain height sampler',async()=>{
 const biome=getOpenWorldBiomeProfile('attic');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/openWorldTerrainHeightSampler=apron\.heightAt/);
 assert.match(main,/sampleContinuousMountainBeltHeight/);
 assert.match(main,/Math\.max\(apronHeightAt\?\.\(x,z\)\?\?0,sampleContinuousMountainBeltHeight\(mountainBelt,x,z\)\)/);
 assert.match(main,/angularSegments:384,radialSegments:64/);
 assert.match(main,/roads:trackData\.roads,roadClearance:34,roadBlend:76/);
 assert.match(main,/treeCount:7000/);
 assert.match(main,/extent:5000,segments:512[\s\S]*maxRelief:biome.relief,edgeFade:620,detailExtent:520/);
 assert.doesNotMatch(main,/createOpenWorldTerrainReliefPlan/);
 assert.match(main,/function sampleOpenWorldGroundHeight\(x,z\)/);
 assert.match(main,/terrainHeightAt:sampleOpenWorldGroundHeight/);
 assert.match(main,/const groundHeight=sampleOpenWorldGroundHeight\(sim\.x,sim\.z\)/);
 assert.match(main,/sampleVehicleVisualGroundOffset\(sim,groundHeight\)/);
 assert.equal((main.match(/terrainHeightAt:sampleOpenWorldGroundHeight/g)||[]).length,1,'only the player consumes the production vehicle terrain sampler');
 assert.match(main,/terrainGradeAt:activeGameMode==='openWorld'\?openWorldTerrainHeightSampler:null/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(tree\.x,tree\.z\)/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(shrub\.x,shrub\.z\)/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(flower\.x,flower\.z\)/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(rock\.x,rock\.z\)/);
 assert.doesNotMatch(main,/createOpenWorldTestFleetWorker|updateOpenWorldTestFleet|createOpenWorldCoveragePlan/);
});

test('terrain sampler is cleared when the world rebuilds so race mode cannot inherit old map elevation',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/openWorldTerrainHeightSampler=null;/);
 assert.match(main,/activeGameMode==='openWorld'&&typeof openWorldTerrainHeightSampler==='function'/);
});

test('regional terrain uses player-centred multi-resolution chunks over the shared apron height field',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createRegionalTerrainLodPlan\(\{heightAt:apron\.heightAt,extent:5000,chunkSize:1000,segments:\[32,16,8,4\]/);
 assert.match(main,/openWorldTerrainLod\.chunks\.forEach\(applyTerrainChunk\)/);
 assert.match(main,/openWorldTerrainLod\.updateBudgeted\(sim\.x,sim\.z,\{maxBuilds:2\}\)/);
 assert.match(main,/openWorldTerrainHeightSampler=apron\.heightAt/);
 assert.match(main,/terrainHeightAt:sampleOpenWorldGroundHeight/);
});
