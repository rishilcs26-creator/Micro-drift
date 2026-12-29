import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeClearcoatFlakeSettings,applyAutomotiveClearcoatFlakes} from '../src/automotiveClearcoatFlakes.js';
test('flake density and intensity stay within safe bounds',()=>{
 assert.deepEqual(normalizeClearcoatFlakeSettings(),{density:145,intensity:.34});
 assert.deepEqual(normalizeClearcoatFlakeSettings({density:900,intensity:4}),{density:260,intensity:.7});
 assert.deepEqual(normalizeClearcoatFlakeSettings({density:NaN,intensity:Infinity}),{density:145,intensity:.34});
});
test('flake shader extends existing paint compile hook and records profile',()=>{
 let previousCalled=false;
 const material={userData:{paint:true},onBeforeCompile:()=>{previousCalled=true;}};
 const profile=applyAutomotiveClearcoatFlakes(material,{density:180,intensity:.4});
 const shader={uniforms:{},vertexShader:'#include <common>\nvoid main(){\n#include <project_vertex>\n}',fragmentShader:'#include <common>\nvoid main(){\n#include <emissivemap_fragment>\n}'};
 material.onBeforeCompile(shader);
 assert.equal(previousCalled,true);
 assert.equal(shader.uniforms.uClearcoatFlakeIntensity.value,.4);
 assert.match(shader.vertexShader,/vClearcoatFlakeWorldPosition/);
 assert.match(shader.fragmentShader,/clearcoatFlakeHash/);
 assert.match(shader.fragmentShader,/totalEmissiveRadiance/);
 assert.equal(material.userData.paint,true);
 assert.equal(material.userData.automotiveClearcoatFlakes.density,profile.density);
});
test('requires a paint material',()=>assert.throws(()=>applyAutomotiveClearcoatFlakes(null),/paint material is required/));
