import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileSmokeProfile,createMobileSmokeShaderPatch,configureMobileVolumetricSmoke,updateMobileVolumetricSmoke} from '../src/mobileVolumetricSmoke.js';

test('mobile smoke quality tiers progressively reduce shader density and scatter',()=>{
 const a=getMobileSmokeProfile(0),b=getMobileSmokeProfile(1),c=getMobileSmokeProfile(2);
 assert.ok(a.density>b.density&&b.density>c.density);
 assert.ok(a.scatter>b.scatter&&b.scatter>c.scatter);
});
test('mobile smoke shader uses a low-cost radial field and no raymarch loop',()=>{
 const patch=createMobileSmokeShaderPatch();
 assert.match(patch.fragmentBody,/gl_PointCoord/);
 assert.match(patch.fragmentBody,/mobileSmokeAge/);
 assert.doesNotMatch(patch.fragmentBody,/for\s*\(/);
});
test('mobile smoke configures only point materials and updates bounded lighting',()=>{
 assert.equal(configureMobileVolumetricSmoke({isMeshBasicMaterial:true}),false);
 const material={isPointsMaterial:true,userData:{}};
 assert.equal(configureMobileVolumetricSmoke(material,1),true);
 assert.equal(material.opacity,getMobileSmokeProfile(1).opacity);
 assert.equal(updateMobileVolumetricSmoke(material,{qualityTier:2,lightIntensity:99}),true);
});
test('mobile smoke shader injection binds profile uniforms',()=>{
 const material={isPointsMaterial:true,userData:{}};
 configureMobileVolumetricSmoke(material,0);
 const shader={vertexShader:'#include <common>\n#include <color_vertex>\ngl_PointSize = size;',fragmentShader:'#include <common>\n#include <color_fragment>',uniforms:{}};
 material.onBeforeCompile(shader,{});
 assert.match(shader.vertexShader,/vMobileSmokeAge/);
 assert.match(shader.vertexShader,/aSmokeScale/);
 assert.match(shader.fragmentShader,/mobileSmokeCore/);
 assert.equal(shader.uniforms.uMobileSmokeDensity.value,getMobileSmokeProfile(0).density);
});
