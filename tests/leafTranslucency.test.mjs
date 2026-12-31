import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleLeafTranslucency} from '../src/leafTranslucency.js';
import {injectFoliageTranslucencyBody} from '../src/foliageTranslucency.js';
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
 assert.match(source,/injectFoliageTranslucencyBody\(shader\.fragmentShader,leafPatch\.fragmentBody\)/);
 assert.match(leafShaderSource,/outgoingLight\s*\+=\s*macroLeafTint\s*\*\s*macroLeafScatter/);
});

test('foliage scatter is injected after outgoingLight exists and before opaque output',()=>{const body='outgoingLight += macroLeafTint * macroLeafScatter;';const fragment=['void main(){','#include <lights_fragment_end>','#include <aomap_fragment>','vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;','#include <opaque_fragment>','}'].join('\n');const patched=injectFoliageTranslucencyBody(fragment,body);const declaration=patched.indexOf('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;'),scatter=patched.indexOf(body),opaque=patched.indexOf('#include <opaque_fragment>');assert.ok(declaration>=0&&scatter>declaration&&opaque>scatter);});
test('foliage shader remains unchanged if the Three.js outgoing-light anchor is absent',()=>{const source='void main(){ gl_FragColor=vec4(1.0); }';assert.equal(injectFoliageTranslucencyBody(source),source);});
