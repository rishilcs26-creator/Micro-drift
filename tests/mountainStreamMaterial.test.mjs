import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMountainStreamMaterial} from '../src/mountainStreamMaterial.js';

const makeUniforms=()=>({time:{value:0},intensity:{value:.12},scale:{value:.42}});
const makeShader=()=>({
 uniforms:{},
 vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n}',
 fragmentShader:'#include <common>\nvoid main(){\n#include <color_fragment>\n}'
});

test('mountain stream shader injects world-space current response and shared uniforms',()=>{
 const material={};
 const uniforms=makeUniforms();
 registerMountainStreamMaterial(material,uniforms);
 const shader=makeShader();
 material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.uStreamTime,uniforms.time);
 assert.equal(shader.uniforms.uStreamIntensity,uniforms.intensity);
 assert.equal(shader.uniforms.uStreamScale,uniforms.scale);
 assert.match(shader.vertexShader,/vMountainStreamWorldPosition=\(modelMatrix\*vec4\(transformed,1\.0\)\)\.xyz;/);
 assert.match(shader.vertexShader,/attribute float streamFlowDistance/);
 assert.match(shader.vertexShader,/attribute float streamSideCoordinate/);\n assert.match(shader.vertexShader,/attribute float streamFlowEnergy/);\n assert.match(shader.vertexShader,/vMountainStreamEnergy=streamFlowEnergy/);
 assert.match(shader.vertexShader,/vMountainStreamSide=streamSideCoordinate/);
 assert.match(shader.vertexShader,/vMountainStreamFlowDistance=streamFlowDistance/);
 assert.match(shader.fragmentShader,/streamCurrentA/);
 assert.match(shader.fragmentShader,/vMountainStreamFlowDistance\*uStreamScale/);
 assert.match(shader.fragmentShader,/streamGlint/);\n assert.match(shader.fragmentShader,/vMountainStreamEnergy\*0\.55/);
 assert.match(shader.fragmentShader,/streamBankEdge/);
 assert.match(shader.fragmentShader,/streamBankFoam/);
 assert.match(shader.fragmentShader,/diffuseColor\.rgb\*=1\.0\+streamGlint\*uStreamIntensity/);
 assert.equal(material.customProgramCacheKey(),'mountain-stream-currents-v5-slope-energy');
});

test('mountain stream shader patch is atomic when a fragment anchor is missing',()=>{
 const material={};
 registerMountainStreamMaterial(material,makeUniforms());
 const shader=makeShader();
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','');
 const originalVertex=shader.vertexShader;
 const originalFragment=shader.fragmentShader;
 assert.throws(()=>material.onBeforeCompile(shader),/anchors are unavailable or ambiguous/);
 assert.equal(shader.vertexShader,originalVertex);
 assert.equal(shader.fragmentShader,originalFragment);
 assert.equal(shader.uniforms.uStreamTime,undefined);
});

test('mountain stream shader rejects malformed inputs and duplicate anchors',()=>{
 assert.throws(()=>registerMountainStreamMaterial(null,makeUniforms()),TypeError);
 assert.throws(()=>registerMountainStreamMaterial({},{}),TypeError);
 const material={};
 registerMountainStreamMaterial(material,makeUniforms());
 const shader=makeShader();
 shader.vertexShader += '\n#include <common>';
 assert.throws(()=>material.onBeforeCompile(shader),/anchors are unavailable or ambiguous/);
});
