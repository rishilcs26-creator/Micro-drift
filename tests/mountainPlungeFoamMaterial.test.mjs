import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMountainPlungeFoamMaterial} from '../src/mountainPlungeFoamMaterial.js';

const uniforms=()=>({time:{value:0},intensity:{value:.14}});
const shader=()=>({
 uniforms:{},
 vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n}',
 fragmentShader:'#include <common>\nvoid main(){\n#include <color_fragment>\n}'
});

test('injects world-space animated plunge-foam turbulence and shared uniforms',()=>{
 const material={};const values=uniforms();
 registerMountainPlungeFoamMaterial(material,values);
 const program=shader();material.onBeforeCompile(program);
 assert.equal(program.uniforms.uPlungeFoamTime,values.time);
 assert.equal(program.uniforms.uPlungeFoamIntensity,values.intensity);
 assert.match(program.vertexShader,/vPlungeFoamWorldPosition=\(modelMatrix\*vec4\(transformed,1\.0\)\)\.xyz/);
 assert.match(program.fragmentShader,/plungeFoamRipple/);
 assert.match(program.fragmentShader,/uPlungeFoamTime/);
 assert.equal(material.customProgramCacheKey(),'mountain-plunge-foam-world-turbulence-v1');
});

test('fails atomically when a required shader anchor is missing',()=>{
 const material={};registerMountainPlungeFoamMaterial(material,uniforms());
 const program=shader();program.fragmentShader=program.fragmentShader.replace('#include <color_fragment>','');
 const vertex=program.vertexShader,fragment=program.fragmentShader;
 assert.throws(()=>material.onBeforeCompile(program),/anchors are unavailable or ambiguous/);
 assert.equal(program.vertexShader,vertex);assert.equal(program.fragmentShader,fragment);
 assert.equal(program.uniforms.uPlungeFoamTime,undefined);
});

test('rejects malformed material inputs and duplicate anchors',()=>{
 assert.throws(()=>registerMountainPlungeFoamMaterial(null,uniforms()),TypeError);
 assert.throws(()=>registerMountainPlungeFoamMaterial({},{}),TypeError);
 const material={};registerMountainPlungeFoamMaterial(material,uniforms());
 const program=shader();program.vertexShader+='\n#include <common>';
 assert.throws(()=>material.onBeforeCompile(program),/anchors are unavailable or ambiguous/);
});
