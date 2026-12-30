import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMountainWetRockMaterial} from '../src/openWorldWetRockMaterial.js';

function makeShader(){
 return {
  vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n}',
  fragmentShader:'#include <common>\nvoid main(){\n#include <roughnessmap_fragment>\n#include <color_fragment>\n}'
 };
}

test('registers world-space mineral breakup and damp roughness on a standard material',()=>{
 const material={needsUpdate:false};
 assert.equal(registerMountainWetRockMaterial(material),material);
 assert.equal(material.needsUpdate,true);
 assert.equal(material.customProgramCacheKey(),'mountain-wet-rock-mineral-sheen-v3');
 const shader=makeShader();
 material.onBeforeCompile(shader);
 assert.ok(shader.vertexShader.includes('vMountainWetRockWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;'));
 assert.ok(shader.fragmentShader.includes('wetRockDampness'));
 assert.ok(shader.fragmentShader.includes('roughnessFactor-wetRockDampness*0.48'));
 assert.ok(shader.fragmentShader.includes('diffuseColor.rgb*=1.0-wetRockDampness*0.19'));
});

test('rejects a missing material instead of silently skipping the shader setup',()=>{
 assert.throws(()=>registerMountainWetRockMaterial(null),TypeError);
});

test('fails clearly when a required vertex insertion point is absent',()=>{
 const material=registerMountainWetRockMaterial({});
 const shader=makeShader(),original={...shader};
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','');
 const failedShader={...shader};
 assert.throws(()=>material.onBeforeCompile(shader),/missing required vertex chunk: #include <begin_vertex>/);
 assert.deepEqual(shader,failedShader);
 assert.equal(shader.fragmentShader,original.fragmentShader);
});

test('does not partially patch vertex shader when a fragment insertion point is absent',()=>{
 const material=registerMountainWetRockMaterial({});
 const shader=makeShader(),original={...shader};
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','');
 const failedShader={...shader};
 assert.throws(()=>material.onBeforeCompile(shader),/missing required fragment chunk: #include <color_fragment>/);
 assert.deepEqual(shader,failedShader);
 assert.equal(shader.vertexShader,original.vertexShader);
});

test('fails clearly when the roughness insertion point is absent',()=>{
 const material=registerMountainWetRockMaterial({});
 const shader=makeShader();
 shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>','');
 assert.throws(()=>material.onBeforeCompile(shader),/missing required fragment chunk: #include <roughnessmap_fragment>/);
});
