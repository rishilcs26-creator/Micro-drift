import test from 'node:test';
import assert from 'node:assert/strict';
import {applyRoadParallaxOcclusion,normalizeRoadParallaxOptions} from '../src/roadParallaxOcclusion.js';
test('parallax options are bounded for stable PC shader cost',()=>{
 assert.deepEqual(normalizeRoadParallaxOptions({steps:99,heightScale:2}),{steps:16,heightScale:.04});
 assert.deepEqual(normalizeRoadParallaxOptions({steps:1,heightScale:-1}),{steps:4,heightScale:.001});
});
test('road material receives a bounded parallax shader patch',()=>{
 const material={onBeforeCompile:null,userData:{}};
 const p=applyRoadParallaxOcclusion(material,{steps:10,heightScale:.018});
 assert.equal(p.steps,10);assert.equal(material.userData.roadParallaxProfile.heightScale,.018);
 let shader={uniforms:{},fragmentShader:'#include <common>\\nvoid main(){\\n#include <map_fragment>\\n}'};
 material.onBeforeCompile(shader);
 assert.match(shader.fragmentShader,/MACRO_POM_STEPS/);
 assert.match(shader.fragmentShader,/macroCurrentUv/);
 assert.match(shader.fragmentShader,/diffuseColor\*=texelColor/);
 assert.equal(shader.uniforms.uRoadParallaxScale.value,.018);
});
test('invalid material fails clearly',()=>assert.throws(()=>applyRoadParallaxOcclusion(null),/road material/));
