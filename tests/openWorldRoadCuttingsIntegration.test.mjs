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

test('cut banks and exposed strata share one versioned bank-profile implementation',()=>{
 const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const geology=fs.readFileSync(new URL('../src/roadCutGeology.js',import.meta.url),'utf8');
 assert.match(source,/openWorldRoadCuttings\.js\?v=build-286-shared-road-cut-profile-1/);
 assert.match(source,/roadCutGeology\.js\?v=build-286-shared-road-cut-profile-1/);
 assert.match(geology,/import \{ sampleRoadCutBankProfile \} from '\.\/openWorldRoadCuttings\.js\?v=build-286-shared-road-cut-profile-1'/);
 assert.match(source,/createRoadCutGeologyPlan\(trackData\.roads,\{[^}]*seed:Object\.keys\(ACTIVE_MAPS\)\.indexOf\(map\.id\)\+101[^}]*heightAt:apron\.heightAt,baseOffset:-\.115/);
});

test('road earthwork ribbon uses the runtime terrain sampler, not the scoped apron local',()=>{
 const source=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const call=source.indexOf('conformRoadEarthworkRibbon(outer.positions');
 assert.ok(call>0);
 const before=source.slice(Math.max(0,call-220),call);
 assert.match(before,/const terrainHeightAt=getOpenWorldRuntimeState\(\)\.terrainHeightSampler/);
 assert.doesNotMatch(source,/conformRoadEarthworkRibbon\(outer\.positions,apron\.heightAt/);
 assert.ok(source.indexOf('getOpenWorldRuntimeState().terrainHeightSampler=terrainBundle.heightAt')<call);
});
