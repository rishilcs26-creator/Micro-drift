import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleLeafTranslucency} from '../src/leafTranslucency.js';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const leafShaderSource=readFileSync(new URL('../src/foliageTranslucency.js',import.meta.url),'utf8');
test('leaf translucency is directional and bounded',()=>{
 assert.equal(sampleLeafTranslucency({normalDotSun:1}),0);
 assert.equal(sampleLeafTranslucency({normalDotSun:0}),0);
 assert.ok(sampleLeafTranslucency({normalDotSun:-1})<=.32);
 assert.ok(sampleLeafTranslucency({normalDotSun:-.5})>0);
 assert.equal(sampleLeafTranslucency({normalDotSun:-1,strength:0}),0);
 assert.equal(sampleLeafTranslucency({normalDotSun:NaN,strength:1}),0);
});
test('open-world canopy shader receives live view-space sun direction',()=>{
 assert.match(source,/uLeafSunDirection/);
 assert.match(source,/getWorldDirection\(foliageSunDirection\)\.negate\(\)/);
 assert.match(source,/lights_fragment_end/);
 assert.match(leafShaderSource,/outgoingLight\s*\+=\s*macroLeafTint\s*\*\s*macroLeafScatter/);
});
