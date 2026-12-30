import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMountainBankWetnessMaterial} from '../src/mountainBankWetnessMaterial.js';

const shader=()=>({uniforms:{},fragmentShader:'#include <common>\nvoid main(){\n#include <color_fragment>\n#include <roughnessmap_fragment>\n}'});

test('binds live wetness and darkens/softens stream-bank material',()=>{
 const material={},uniforms={wetness:{value:.5}};
 registerMountainBankWetnessMaterial(material,uniforms);
 const program=shader();material.onBeforeCompile(program);
 assert.equal(program.uniforms.uMountainBankWetness,uniforms.wetness);
 assert.match(program.fragmentShader,/mix\(1\.0,0\.72/);
 assert.match(program.fragmentShader,/roughnessFactor=mix\(roughnessFactor,0\.58/);
 assert.equal(material.customProgramCacheKey(),'mountain-bank-weather-wetness-v1');
});

test('leaves shader unchanged if any required anchor is absent or ambiguous',()=>{
 const material={};registerMountainBankWetnessMaterial(material,{wetness:{value:0}});
 const program=shader();program.fragmentShader=program.fragmentShader.replace('#include <roughnessmap_fragment>','');
 const original=program.fragmentShader;
 assert.throws(()=>material.onBeforeCompile(program),/anchors are unavailable or ambiguous/);
 assert.equal(program.fragmentShader,original);
});

test('rejects invalid material uniforms',()=>{
 assert.throws(()=>registerMountainBankWetnessMaterial(null,{wetness:{value:0}}),TypeError);
 assert.throws(()=>registerMountainBankWetnessMaterial({},{}),TypeError);
});
