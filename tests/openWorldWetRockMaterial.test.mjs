import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMountainWetRockMaterial} from '../src/openWorldWetRockMaterial.js';

test('registers world-space mineral breakup and damp roughness on a standard material',()=>{
 const material={needsUpdate:false};
 assert.equal(registerMountainWetRockMaterial(material),material);
 assert.equal(material.needsUpdate,true);
 assert.equal(material.customProgramCacheKey(),'mountain-wet-rock-mineral-sheen-v1');
 const shader={vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n}',fragmentShader:'#include <common>\nvoid main(){\n#include <roughnessmap_fragment>\n#include <color_fragment>\n}'};
 material.onBeforeCompile(shader);
 assert.ok(shader.vertexShader.includes('vMountainWetRockWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;'));
 assert.ok(shader.fragmentShader.includes('wetRockDampness'));
 assert.ok(shader.fragmentShader.includes('roughnessFactor-wetRockDampness*0.48'));
 assert.ok(shader.fragmentShader.includes('diffuseColor.rgb*=1.0-wetRockDampness*0.19'));
});

test('rejects a missing material instead of silently skipping the shader setup',()=>{
 assert.throws(()=>registerMountainWetRockMaterial(null),TypeError);
});
