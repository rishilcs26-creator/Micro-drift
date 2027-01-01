import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
const fleet=await readFile(new URL('../src/worldDriveQaFleet.js',import.meta.url),'utf8');
const system=await readFile(new URL('../docs/PROJECT_SYSTEM_MAP.md',import.meta.url),'utf8');
test('stream banks and pool wet-rock bands receive the active destination terrain sampler',()=>{
 assert.match(main,/openWorldMountainStreamDetails\.js\?v=build-277-terrain-conforming-stream-banks-1/);
 assert.match(main,/openWorldMountainWetRocks\.js\?v=build-278-terrain-conforming-wet-rocks-1/);
 assert.match(main,/createMountainStreamDetailPlan\(\{[^}]*terrainHeightAt:\(x,z\)=>typeof getOpenWorldRuntimeState\(\)\.terrainHeightSampler==='function'\?getOpenWorldRuntimeState\(\)\.terrainHeightSampler\(x,z\):NaN/s);
 assert.match(main,/createMountainPoolWetRockPlan\(\{[^}]*terrainHeightAt:\(x,z\)=>typeof getOpenWorldRuntimeState\(\)\.terrainHeightSampler==='function'\?getOpenWorldRuntimeState\(\)\.terrainHeightSampler\(x,z\):NaN/s);
});
test('off-road QA coverage is separately persisted and reported',()=>{
 assert.match(fleet,/const offRoadKey='offroad:'/);
 assert.match(fleet,/offRoadCoverageCells/);
 assert.match(fleet,/MAX_OFFROAD_SPATIAL_CELLS_PER_AGENT/);\n assert.match(fleet,/sample\.offRoad!==true/);
});
test('swarm build architecture entries are maintained',()=>{
 for(const build of ['Build 277: terrain-conforming mountain stream banks','Build 278: terrain-conforming pool wet-rock bands','Build 279: explicit off-road QA coverage'])assert.ok(system.includes(build),build);
});
