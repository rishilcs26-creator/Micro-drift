import test from 'node:test';
import assert from 'node:assert/strict';
import {applyVolumetricSmokeMaterial,normalizeVolumetricSmokeOptions,updateVolumetricSmokeTime} from '../src/volumetricDriftSmoke.js';
test('volumetric smoke profile is bounded',()=>{
 assert.deepEqual(normalizeVolumetricSmokeOptions({density:9,scattering:-1}),{density:1.4,scattering:0});
});
test('smoke material receives layered volumetric shading and animated time',()=>{
 const material={userData:{},onBeforeCompile:null};
 applyVolumetricSmokeMaterial(material);
 const shader={uniforms:{},fragmentShader:'#include <common>\\nvoid main(){\\n#include <map_particle_fragment>\\n}'};
 material.onBeforeCompile(shader);
 assert.match(shader.fragmentShader,/macroSmokeCore/);
 assert.match(shader.fragmentShader,/macroSmokeDensity/);
 assert.equal(shader.uniforms.uMacroSmokeTime.value,0);
 updateVolumetricSmokeTime(material,.05);
 assert.equal(shader.uniforms.uMacroSmokeTime.value,.05);
});
test('missing smoke material fails clearly',()=>assert.throws(()=>applyVolumetricSmokeMaterial(null),/smoke points material/));
