import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('open-world cut banks receive the exact authoritative apron sampler',()=>{
 const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const apron=source.indexOf('const baseApron=createLandscapeApronPlan');
 const cutting=source.indexOf('const cuttings=createOpenWorldRoadCuttingPlan');
 assert.ok(apron>=0&&cutting>apron);
 assert.match(source,/createOpenWorldRoadCuttingPlan\(trackData\.roads,\{[^}]*heightAt:apron\.heightAt/);
});

test('layered road geology receives the exact same terrain sampler and bank seed as the cut banks',()=>{
 const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/createRoadCutGeologyPlan\(trackData\.roads,\{[^}]*seed:Object\.keys\(ACTIVE_MAPS\)\.indexOf\(map\.id\)\+101[^}]*heightAt:apron\.heightAt,baseOffset:-\.115/);
 assert.match(source,/roadCutGeology\.js\?v=build-285-terrain-locked-road-cut-geology-1/);
});
