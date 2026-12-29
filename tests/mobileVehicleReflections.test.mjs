import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileReflectionProfile,createMobileReflectionShaderPatch,configureMobileVehicleReflection,applyMobileVehicleReflectionGrade} from '../src/mobileVehicleReflections.js';

test('mobile reflection tiers reduce sheen intensity as quality drops',()=>{
 const a=getMobileReflectionProfile(0),b=getMobileReflectionProfile(1),c=getMobileReflectionProfile(2);
 assert.ok(a.intensity>b.intensity&&b.intensity>c.intensity);
 assert.ok(a.exponent<c.exponent);
});
test('mobile reflection shader uses a view-angle fresnel and sky-ground grade',()=>{
 const patch=createMobileReflectionShaderPatch();
 assert.match(patch,/mobileReflectionFresnel/);
 assert.match(patch,/uMobileReflectionSky/);
 assert.match(patch,/uMobileReflectionGround/);
 assert.doesNotMatch(patch,/samplerCube|textureCube/);
});
test('mobile reflection only patches standard or physical materials',()=>{
 assert.equal(configureMobileVehicleReflection({isMeshBasicMaterial:true}),false);
 const material={isMeshStandardMaterial:true,userData:{},metalness:.7,roughness:.3};
 assert.equal(configureMobileVehicleReflection(material,1),true);
 assert.equal(material.userData.mobileVehicleReflectionPatched,true);
 assert.equal(applyMobileVehicleReflectionGrade(null),0);
});
test('mobile reflection shader injects uniforms after existing material compile hook',()=>{
 let priorCalled=false;
 const material={isMeshPhysicalMaterial:true,userData:{},onBeforeCompile(){priorCalled=true;}};
 configureMobileVehicleReflection(material,0);
 const shader={fragmentShader:'#include <common>\\n#include <emissivemap_fragment>',uniforms:{}};
 material.onBeforeCompile(shader,{});
 assert.equal(priorCalled,true);
 assert.match(shader.fragmentShader,/mobileReflectionFresnel/);
 assert.equal(shader.uniforms.uMobileReflectionIntensity.value,getMobileReflectionProfile(0).intensity);
});
