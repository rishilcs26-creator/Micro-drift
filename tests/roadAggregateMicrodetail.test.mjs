import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRoadAggregateSettings,applyRoadAggregateMicrodetail} from '../src/roadAggregateMicrodetail.js';
test('road aggregate settings are bounded with safe defaults',()=>{
 assert.deepEqual(normalizeRoadAggregateSettings(),{strength:.22,scale:185});
 assert.deepEqual(normalizeRoadAggregateSettings({strength:9,scale:1}),{strength:.42,scale:40});
 assert.deepEqual(normalizeRoadAggregateSettings({strength:NaN,scale:Infinity}),{strength:.22,scale:185});
});
test('microdetail installs stable shader hooks and records profile',()=>{
 const material={userData:{existing:true}};
 const profile=applyRoadAggregateMicrodetail(material,{strength:.3,scale:200});
 assert.equal(profile.strength,.3);
 assert.equal(material.userData.existing,true);
 assert.equal(material.userData.roadAggregateMicrodetail.scale,200);
 assert.match(material.customProgramCacheKey(),/road-aggregate-microdetail-v1/);
 let shader={uniforms:{},vertexShader:'#include <common>\nvoid main(){\n#include <uv_vertex>\n}',fragmentShader:'#include <common>\nvoid main(){\n#include <roughnessmap_fragment>\n}'};
 material.onBeforeCompile(shader);
 assert.match(shader.fragmentShader,/roadAggregateHash/);
 assert.match(shader.fragmentShader,/roughnessFactor=clamp/);
 assert.equal(shader.uniforms.uRoadAggregateStrength.value,.3);
});
test('rejects missing material',()=>assert.throws(()=>applyRoadAggregateMicrodetail(null),/material is required/));
