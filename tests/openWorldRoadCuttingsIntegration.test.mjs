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
