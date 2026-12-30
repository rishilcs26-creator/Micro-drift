import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('player and invisible QA fleet consume the same rendered terrain height sampler',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/openWorldTerrainHeightSampler=apron\.heightAt/);
 assert.match(main,/sampleContinuousMountainBeltHeight/);
 assert.match(main,/Math\.max\(apronHeightAt\?\.\(x,z\)\?\?0,sampleContinuousMountainBeltHeight\(mountainBelt,x,z\)\)/);
 assert.match(main,/angularSegments:384,radialSegments:64/);
 assert.match(main,/roads:trackData\.roads,roadClearance:34,roadBlend:76/);
 assert.match(main,/extent:5000,segments:256[\s\S]*maxRelief:110,edgeFade:620,detailExtent:520/);
 assert.doesNotMatch(main,/createOpenWorldTerrainReliefPlan/);
 assert.match(main,/function sampleOpenWorldGroundHeight\(x,z\)/);
 assert.match(main,/terrainHeightAt:sampleOpenWorldGroundHeight/);
 assert.match(main,/const groundHeight=sampleOpenWorldGroundHeight\(sim\.x,sim\.z\)/);
 assert.match(main,/sampleVehicleVisualGroundOffset\(sim,groundHeight\)/);
 assert.equal((main.match(/terrainHeightAt:sampleOpenWorldGroundHeight/g)||[]).length,2,'player and QA fleet share one contact sampler');
 assert.match(main,/terrainGradeAt:openWorldTerrainHeightSampler/);
 assert.match(main,/terrainGradeAt:activeGameMode==='openWorld'\?openWorldTerrainHeightSampler:null/);
 assert.ok(main.indexOf('const mountainPlan=createDistantMountainRangePlan')<main.indexOf('const landscape=createOpenWorldLandscapePlan'),'mountain heightfield must exist before regional vegetation placement');
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(tree\.x,tree\.z\)/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(shrub\.x,shrub\.z\)/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(flower\.x,flower\.z\)/);
 assert.match(main,/const ground=sampleOpenWorldGroundHeight\(rock\.x,rock\.z\)/);
 assert.match(main,/groundY:\(x,z\)=>sampleOpenWorldGroundHeight\(x,z\)/);

});

test('terrain sampler is cleared when the world rebuilds so race mode cannot inherit old map elevation',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/openWorldTerrainHeightSampler=null;/);
 assert.match(main,/activeGameMode==='openWorld'&&typeof openWorldTerrainHeightSampler==='function'/);
});
