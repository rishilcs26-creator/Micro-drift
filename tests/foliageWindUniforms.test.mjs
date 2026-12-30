import test from 'node:test';
import assert from 'node:assert/strict';
import {updateFoliageWindShader} from '../src/foliageWindUniforms.js';

test('updates shared wind uniforms when optional leaf uniforms are absent',()=>{
 const wind={x:0,z:0,set(x,z){this.x=x;this.z=z;}};
 const shader={uniforms:{uFoliageTime:{value:0},uFoliageWind:{value:wind},uFoliageSway:{value:0}}};
 assert.equal(updateFoliageWindShader(shader,{time:12,windX:.4,windZ:-.2,sway:.7,sunIntensity:.8}),true);
 assert.equal(shader.uniforms.uFoliageTime.value,12);
 assert.deepEqual([wind.x,wind.z],[.4,-.2]);
 assert.equal(shader.uniforms.uFoliageSway.value,.7);
});

test('updates leaf transmission uniforms when present',()=>{
 const direction={x:0,y:0,z:0,copy(other){Object.assign(this,other);}};
 const shader={uniforms:{uLeafSunDirection:{value:direction},uLeafSunIntensity:{value:0}}};
 updateFoliageWindShader(shader,{sunDirection:{x:1,y:2,z:3},sunIntensity:.65});
 assert.deepEqual([direction.x,direction.y,direction.z],[1,2,3]);
 assert.equal(shader.uniforms.uLeafSunIntensity.value,.65);
});

test('missing shader or uniform collection is a safe no-op',()=>{
 assert.equal(updateFoliageWindShader(null),false);
 assert.equal(updateFoliageWindShader({}),false);
 assert.equal(updateFoliageWindShader({uniforms:{}}),true);
});

test('sun direction is safe when the leaf uniform or its copy target is absent',()=>{
 const direction={x:1,y:2,z:3};
 assert.doesNotThrow(()=>updateFoliageWindShader({uniforms:{}},{sunDirection:direction}));
 assert.doesNotThrow(()=>updateFoliageWindShader({uniforms:{uLeafSunDirection:{value:null}}},{sunDirection:direction}));
 assert.doesNotThrow(()=>updateFoliageWindShader({uniforms:{uLeafSunDirection:{value:{}}}},{sunDirection:direction}));
});

test('leaf wetness is clamped and remains optional for non-canopy materials',()=>{
 const shader={uniforms:{uLeafWetness:{value:0}}};
 updateFoliageWindShader(shader,{leafWetness:1.7});
 assert.equal(shader.uniforms.uLeafWetness.value,1);
 updateFoliageWindShader(shader,{leafWetness:-.5});
 assert.equal(shader.uniforms.uLeafWetness.value,0);
 assert.doesNotThrow(()=>updateFoliageWindShader({uniforms:{}},{leafWetness:.6}));
});
