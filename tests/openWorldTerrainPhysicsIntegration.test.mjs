import test from 'node:test';
import {getOpenWorldBiomeProfile} from '../src/openWorldBiomeProfiles.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('player vehicle consumes the shared terrain height sampler and mountain heightfield',async()=>{
 const biome=getOpenWorldBiomeProfile('attic');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/baseHeightAt:getOpenWorldRuntimeState\(\)\.terrainHeightSampler/);
 assert.match(main,/sampleContinuousMountainBeltHeight/);
 assert.match(main,/detailHeightAt:\(x,z\)=>sampleContinuousMountainBeltHeight\(mountainBelt,x,z\)/);
 assert.match(main,/angularSegments:384,radialSegments:64/);
 assert.match(main,/roads:trackData\.roads,roadClearance:34,roadBlend:76/);
 assert.match(main,/treeCount:biome\.trees,extent:4300/);
 assert.match(main,/extent:5000,segments:1024[\s\S]*maxRelief:destinationProfile\.relief,edgeFade:destinationProfile\.landform==='rolling-prairie'\?900:destinationProfile\.landform==='marine-cliffs'\?520:620,detailExtent:680/);
 assert.doesNotMatch(main,/createOpenWorldTerrainReliefPlan/);
 assert.match(main,/createOpenWorldGroundContactSampler\(\{/);
 assert.match(main,/isOpenWorld:\(\)=>activeGameMode==='openWorld'/);
 assert.match(main,/terrainHeightAt:\(x,z\)=>typeof getOpenWorldRuntimeState\(\)\.terrainHeightSampler==='function'\?getOpenWorldRuntimeState\(\)\.terrainHeightSampler\(x,z\):0/);
 assert.match(main,/terrainHeightAt:sampleOpenWorldGroundHeight/);
 assert.equal((main.match(/terrainHeightAt:sampleOpenWorldGroundHeight/g)||[]).length,2,'player physics and terrain-aware tyre spray consume the production terrain sampler');
 assert.match(main,/terrainGradeAt:activeGameMode==='openWorld'\?getOpenWorldRuntimeState\(\)\.terrainHeightSampler:null/);
 assert.match(main,/treeTransform\.position\.set\(tree\.x,tree\.y\+treeSpecies\.profile\.trunkHeight/);
 assert.match(main,/treeTransform\.position\.set\(tree\.x,tree\.y\+treeSpecies\.profile\.canopyHeights\[variant\]\*tree\.scale,tree\.z\)/);
 assert.doesNotMatch(main,/sampleOpenWorldGroundHeight\(tree\.x,tree\.z\)/,'tree canopy and trunk must share the planner-sampled ground datum');
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(shrub\.x,shrub\.z\)/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(flower\.x,flower\.z\)/);
 assert.match(main,/const ground=Number\.isFinite\(rock\.y\)\?rock\.y:sampleOpenWorldGroundHeight\(rock\.x,rock\.z\)/,'terrain-conforming rocks must use the planner-sampled ground datum with a finite legacy fallback');
 assert.doesNotMatch(main,/createOpenWorldTestFleetWorker|updateOpenWorldTestFleet|createOpenWorldCoveragePlan/);
 assert.ok(biome.trees>0);
});

test('terrain sampler is cleared when the world rebuilds so race mode cannot inherit old map elevation',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/terrainHeightSampler:null/);
 assert.match(main,/isOpenWorld:\(\)=>activeGameMode==='openWorld'/);
 assert.match(main,/terrainHeightSampler:null/);
});

test('regional terrain uses player-centred multi-resolution chunks over the shared apron height field',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createRegionalTerrainLodPlan\(\{heightAt:apron\.heightAt,extent:5000,chunkSize:1000,segments:\[256,128,64,32\]/);
 assert.match(main,/createMspTerrainLodLifecycle\(\{mapId:map\.id,initialChunks:getOpenWorldRuntimeState\(\)\.terrainLod\.chunks,applyChunk:applyTerrainChunk/);
 assert.match(main,/return previousGeometry/);
 assert.match(main,/getOpenWorldRuntimeState\(\)\.terrainLod\.updateBudgeted\(sim\.x,sim\.z,OPEN_WORLD_TERRAIN_LOD_BUILD_BUDGET\)/);
 assert.match(main,/OPEN_WORLD_TERRAIN_LOD_BUILD_BUDGET=Object\.freeze\(\{maxBuilds:2,maxBuildBytes:4718592,maxTransientGeometryBytes:67108864,maxMillisecondsPerTick:3\}\)/);
 assert.match(main,/baseHeightAt:getOpenWorldRuntimeState\(\)\.terrainHeightSampler/);
 assert.match(main,/terrainHeightAt:sampleOpenWorldGroundHeight/);
});
