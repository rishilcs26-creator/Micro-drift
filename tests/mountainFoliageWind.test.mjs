import test from 'node:test';
import assert from 'node:assert/strict';
import {registerMountainFoliageWindMaterial} from '../src/mountainFoliageWind.js';

test('mountain foliage wind installs stable instance-space vertex deformation',()=>{
 const material={userData:{}};
 registerMountainFoliageWindMaterial(material,1.2);
 const shader={uniforms:{},vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n}'};
 material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.uFoliageTime.value,0);
 assert.deepEqual([shader.uniforms.uFoliageWind.value.x,shader.uniforms.uFoliageWind.value.y],[0,0]);
 assert.equal(typeof shader.uniforms.uFoliageWind.value.set,'function');
 assert.equal(shader.uniforms.uFoliageSway.value,1.2);
 assert.match(shader.vertexShader,/instanceMatrix\[3\]\.x/);
 assert.match(shader.vertexShader,/mountainWindHeight \* mountainWindHeight/);
 assert.match(shader.vertexShader,/transformed\.z \+=/);
 assert.equal(material.userData.foliageWindShader,shader);
 assert.equal(material.userData.foliageWindSwayScale,1.2);
 assert.equal(material.customProgramCacheKey(),'macro-drift-mountain-foliage-wind-v1');
});

test('mountain foliage wind rejects invalid materials and unsafe sway settings',()=>{
 assert.throws(()=>registerMountainFoliageWindMaterial(null),TypeError);
 assert.throws(()=>registerMountainFoliageWindMaterial({},-0.1),TypeError);
 assert.throws(()=>registerMountainFoliageWindMaterial({},2.1),TypeError);
 assert.throws(()=>registerMountainFoliageWindMaterial({},NaN),TypeError);
});


test('mountain foliage wind rejects shader programs missing required insertion anchors',()=>{
 const material={userData:{}};
 registerMountainFoliageWindMaterial(material,.8);
 const shader={uniforms:{},vertexShader:'void main(){gl_Position=vec4(0.0);}'};
 const original=shader.vertexShader;
 assert.throws(()=>material.onBeforeCompile(shader),/shader anchors are unavailable/);
 assert.equal(shader.vertexShader,original);
 assert.equal(material.userData.foliageWindShader,undefined);
});
