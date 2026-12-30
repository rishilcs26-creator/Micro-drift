import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
test('dry asphalt microfacet roughness is distance faded and suppressed by wet film',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=source.indexOf('function registerOpenWorldRoadWetnessMaterial');
 const end=source.indexOf('\nfunction createOpenWorldWeatherVisuals',start);
 const block=source.slice(start,end);
 assert.match(block,/macroRoadDryGrainFade = 1\.0 - smoothstep\(24\.0, 140\.0, length\(vViewPosition\)\)/);
 assert.match(block,/macroRoadDryGrainMask = \(1\.0 - macroRoadWetMask \* 0\.72\)/);
 assert.match(block,/macroRoadMicrofacetBreakup \* 0\.024 \* macroRoadDryGrainMask/);
 assert.match(block,/dry-asphalt-roughness-grain-1/);
});
