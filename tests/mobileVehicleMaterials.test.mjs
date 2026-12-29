import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobilePaintProfile,createMobilePaintShaderPatch,configureMobileMetallicFlakes,applyMobileMetallicFlakes} from '../src/mobileVehicleMaterials.js';

test('mobile paint tiers reduce shader detail as frame pressure rises',()=>{
 const ultra=getMobilePaintProfile(0),high=getMobilePaintProfile(1),standard=getMobilePaintProfile(2);
 assert.ok(ultra.density>high.density&&high.density>standard.density);
 assert.ok(ultra.intensity>high.intensity&&high.intensity>standard.intensity);
 assert.ok(ultra.fadeEnd>standard.fadeEnd);
});
test('mobile paint shader uses a single cell hash rather than the PC neighbourhood search',()=>{
 const patch=createMobilePaintShaderPatch();
 assert.match(patch.fragmentBody,/mobilePaintHash/);
 assert.doesNotMatch(patch.fragmentBody,/for\s*\(/);
 assert.match(patch.fragmentBody,/cameraPosition/);
});
test('mobile paint configuration fails closed for unsupported materials',()=>{
 assert.equal(configureMobileMetallicFlakes({isMeshBasicMaterial:true}),false);
 const gltfPaint={isMeshStandardMaterial:true,userData:{},metalness:.7,roughness:.3};
 assert.equal(configureMobileMetallicFlakes(gltfPaint),true);
 assert.equal(gltfPaint.userData.mobileMetallicFlakesPatched,true);
 const root={traverse(fn){fn({isMesh:true,material:gltfPaint});}};
 assert.equal(applyMobileMetallicFlakes(root,1),1);
 assert.equal(applyMobileMetallicFlakes(null,0),0);
});
test('mobile paint profile clamps invalid and high quality tiers safely',()=>{
 assert.deepEqual(getMobilePaintProfile(-1),getMobilePaintProfile(0));
 assert.deepEqual(getMobilePaintProfile(99),getMobilePaintProfile(2));
});

test('mobile metallic shader injects into expected Three.js chunks and binds tier uniforms',()=>{
 const material={isMeshStandardMaterial:true,userData:{}};
 assert.equal(configureMobileMetallicFlakes(material,getMobilePaintProfile(1)),true);
 const shader={vertexShader:'#include <common>\\n#include <begin_vertex>',fragmentShader:'#include <common>\\n#include <emissivemap_fragment>',uniforms:{}};
 material.onBeforeCompile(shader,{});
 assert.match(shader.vertexShader,/vMobilePaintWorldPosition/);
 assert.match(shader.fragmentShader,/mobilePaintHash/);
 assert.match(shader.fragmentShader,/totalEmissiveRadiance/);
 assert.equal(shader.uniforms.uMobileFlakeDensity.value,getMobilePaintProfile(1).density);
});
