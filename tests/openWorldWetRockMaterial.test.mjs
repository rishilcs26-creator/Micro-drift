import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMountainWetRockMaterial} from '../src/openWorldWetRockMaterial.js';

function makeMaterial(){
 const material={needsUpdate:false,userData:{}};
 registerMountainWetRockMaterial(material);
 return material;
}
function makeShader(){
 return {
  vertexShader:'#include <common>\\nvoid main(){\\n#include <begin_vertex>\\n}',
  fragmentShader:'#include <common>\\nvoid main(){\\n#include <roughnessmap_fragment>\\n#include <color_fragment>\\n}'
 };
}

test('registers guarded world-space mineral breakup and damp roughness',()=>{
 const material=makeMaterial();
 assert.equal(material.needsUpdate,true);
 assert.equal(material.customProgramCacheKey(),'mountain-wet-rock-mineral-sheen-v2-guarded');
 const shader=makeShader();
 material.onBeforeCompile(shader);
 assert.equal(material.userData.mountainWetRockShaderStatus,'patched');
 assert.ok(shader.vertexShader.includes('vMountainWetRockWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;'));
 assert.ok(shader.fragmentShader.includes('wetRockDampness'));
 assert.ok(shader.fragmentShader.includes('roughnessFactor-wetRockDampness*0.48'));
 assert.ok(shader.fragmentShader.includes('diffuseColor.rgb*=1.0-wetRockDampness*0.19'));
});

test('skips the entire patch if a required shader chunk is absent',()=>{
 const material=makeMaterial();
 const shader=makeShader();
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','');
 const before={...shader};
 material.onBeforeCompile(shader);
 assert.deepEqual(shader,before,'a failed patch must not leave partially injected shader code');
 assert.equal(material.userData.mountainWetRockShaderStatus,'skipped-missing-or-duplicate-chunk');
});

test('skips duplicate shader chunks instead of injecting ambiguous GLSL',()=>{
 const material=makeMaterial();
 const shader=makeShader();
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\\n#include <common>');
 const before={...shader};
 material.onBeforeCompile(shader);
 assert.deepEqual(shader,before);
 assert.equal(material.userData.mountainWetRockShaderStatus,'skipped-missing-or-duplicate-chunk');
});

test('rejects a missing material instead of silently skipping shader setup',()=>{
 assert.throws(()=>registerMountainWetRockMaterial(null),TypeError);
});
