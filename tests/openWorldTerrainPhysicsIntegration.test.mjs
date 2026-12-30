import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('player and invisible QA fleet consume the same rendered terrain height sampler',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/openWorldTerrainHeightSampler=apron\.heightAt/);
 assert.match(main,/function sampleOpenWorldGroundHeight\(x,z\)/);
 assert.match(main,/terrainHeightAt:sampleOpenWorldGroundHeight/);
 assert.match(main,/car\.position\.set\(sim\.x,\.08\+sim\.height\+sampleVehicleVisualGroundOffset\(sim\)\+sampleOpenWorldGroundHeight\(sim\.x,sim\.z\),sim\.z\)/);
 assert.equal((main.match(/terrainHeightAt:sampleOpenWorldGroundHeight/g)||[]).length,2,'player and QA fleet share one sampler');
});

test('terrain sampler is cleared when the world rebuilds so race mode cannot inherit old map elevation',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/openWorldTerrainHeightSampler=null;/);
 assert.match(main,/activeGameMode==='openWorld'&&typeof openWorldTerrainHeightSampler==='function'/);
});
