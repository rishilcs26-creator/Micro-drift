import test from 'node:test';
import assert from 'node:assert/strict';
import {registerWaterfallSprayMaterial} from '../src/waterfallSprayMaterial.js';

const makeShader=()=>({
 uniforms:{},
 vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\ngl_PointSize = size;\n}',
 fragmentShader:'#include <common>\nvoid main(){\n#include <color_fragment>\n}'
});
const makeUniforms=()=>({time:{value:0}});

test('waterfall spray shader injects bounded particle motion and soft circular fade',()=>{
 const material={};
 const uniforms=makeUniforms();
 registerWaterfallSprayMaterial(material,uniforms);
 const shader=makeShader();
 material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.uSprayTime,uniforms.time);
 assert.match(shader.vertexShader,/aSprayVelocity/);
 assert.match(shader.vertexShader,/sprayAge=mod/);
 assert.match(shader.vertexShader,/gl_PointSize = size\*aSpraySize/);
 assert.match(shader.fragmentShader,/vSprayFade/);
 assert.match(shader.fragmentShader,/gl_PointCoord/);
 assert.equal(material.customProgramCacheKey(),'animated-waterfall-mist-v3-atomic');
});

test('waterfall spray shader leaves both stages untouched when an anchor is missing',()=>{
 const material={};
 registerWaterfallSprayMaterial(material,makeUniforms());
 const shader=makeShader();
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','');
 const vertex=shader.vertexShader,fragment=shader.fragmentShader;
 assert.throws(()=>material.onBeforeCompile(shader),/anchors are unavailable or ambiguous/);
 assert.equal(shader.vertexShader,vertex);
 assert.equal(shader.fragmentShader,fragment);
 assert.equal(shader.uniforms.uSprayTime,undefined);
});

test('waterfall spray shader rejects malformed input and duplicate anchors',()=>{
 assert.throws(()=>registerWaterfallSprayMaterial(null,makeUniforms()),TypeError);
 assert.throws(()=>registerWaterfallSprayMaterial({},{}),TypeError);
 const material={};
 registerWaterfallSprayMaterial(material,makeUniforms());
 const shader=makeShader();
 shader.vertexShader+='\n#include <common>';
 assert.throws(()=>material.onBeforeCompile(shader),/anchors are unavailable or ambiguous/);
});
