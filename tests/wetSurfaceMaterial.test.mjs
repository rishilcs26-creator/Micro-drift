import test from 'node:test';
import assert from 'node:assert/strict';
import {attachWetSurfaceEffect} from '../src/wetSurfaceMaterial.js';

function mockMaterial(){
 return {userData:{},onBeforeCompile(){this.originalCalled=true;},customProgramCacheKey(){return 'base';}};
}
const shader=()=>({uniforms:{},fragmentShader:'#include <common>\nvoid main(){\n#include <color_fragment>\n#include <roughnessmap_fragment>\n}'});

test('wet surface patch preserves base compile callback and adds stable uniforms',()=>{
 const material=mockMaterial(),effect=attachWetSurfaceEffect(material,{wetness:.5});
 const program=shader();material.onBeforeCompile(program,{});
 assert.equal(material.originalCalled,true);
 assert.equal(material.userData.wetSurfacePatchApplied,true);
 assert.match(program.fragmentShader,/uMacroWetness/);
 assert.ok(program.fragmentShader.includes('#include <common>\\nuniform float uMacroWetness;'));
 assert.doesNotMatch(program.fragmentShader,/\\\\n/,'GLSL source must contain real line breaks');
 assert.match(program.fragmentShader,/roughnessFactor = mix/);
 assert.match(program.fragmentShader,/diffuseColor\.rgb \*= 1\.0/);
 assert.equal(program.uniforms.uMacroWetness,effect.uniforms.wetness);
 assert.equal(material.customProgramCacheKey(),'base|macro-drift-wet-surface-v1');
});

test('wetness can be animated through uniforms without shader recompilation',()=>{
 const material=mockMaterial(),effect=attachWetSurfaceEffect(material);
 const program=shader();material.onBeforeCompile(program,{});
 assert.equal(effect.setWetness(.7),.7);
 assert.equal(program.uniforms.uMacroWetness.value,.7);
 assert.equal(effect.setWetness(3),1);
 assert.equal(effect.setWetness(-1),0);
});

test('wet surface defaults are neutral and preserve dry material appearance',()=>{
 const effect=attachWetSurfaceEffect(mockMaterial());
 assert.equal(effect.getWetness(),0);
 assert.equal(effect.uniforms.wetRoughness.value,.16);
 assert.equal(effect.uniforms.darkening.value,.22);
});

test('missing shader chunks fail safely without crashing compilation',()=>{
 const material=mockMaterial();attachWetSurfaceEffect(material);
 const program={uniforms:{},fragmentShader:'void main(){gl_FragColor=vec4(1.0);}'};
 assert.doesNotThrow(()=>material.onBeforeCompile(program,{}));
 assert.equal(material.userData.wetSurfacePatchApplied,false);
});

test('invalid material input is rejected',()=>{
 assert.throws(()=>attachWetSurfaceEffect(null),TypeError);
});
