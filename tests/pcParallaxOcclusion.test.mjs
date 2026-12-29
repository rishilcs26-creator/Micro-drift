import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPCParallaxOcclusion,configurePCParallaxOcclusion,createPCParallaxFragmentPatch,createPCParallaxUniformPatch,getPCParallaxProfile} from '../src/pcParallaxOcclusion.js';
function material(){
 return {isMeshStandardMaterial:true,map:{},userData:{},needsUpdate:false,onBeforeCompile:null};
}
const shaderFixture=()=>({uniforms:{},fragmentShader:'#include <common>\\n#include <uv_pars_fragment>\\nvoid main(){\\n#include <map_fragment>\\n}'});
test('PC POM profiles scale ray steps and depth by graphics quality',()=>{
 assert.ok(getPCParallaxProfile('high').steps>getPCParallaxProfile('standard').steps);
 assert.ok(getPCParallaxProfile('ultra').scale>getPCParallaxProfile('high').scale);
});
test('POM shader performs bounded view-dependent height traversal and UV interpolation',()=>{
 const patch=createPCParallaxFragmentPatch();
 assert.match(patch,/pcPomIndex < 32/);
 assert.match(patch,/pcPomViewTS/);
 assert.match(patch,/pcPomBlend/);
 assert.match(patch,/#define vNormalMapUv pcPomUv/);
 assert.match(createPCParallaxUniformPatch(),/uniform float pcPomScale/);
});
test('only mapped standard and physical materials receive POM',()=>{
 const road=material({isTexture:true}),unmapped={isMeshStandardMaterial:true,map:{},userData:{}},root={traverse(fn){fn({material:road});fn({material:unmapped});}};
 assert.equal(applyPCParallaxOcclusion(root),0);
 assert.equal(configurePCParallaxOcclusion(road),true);
 assert.equal(configurePCParallaxOcclusion(unmapped),false);\n assert.equal(configurePCParallaxOcclusion(material()),false);
});
test('shader patch preserves earlier callbacks and injects POM UVs and uniforms',()=>{
 const road=material();road.onBeforeCompile=shader=>{shader.original=true;};
 configurePCParallaxOcclusion(road,getPCParallaxProfile('high'));
 const shader=shaderFixture();road.onBeforeCompile(shader,{});
 assert.equal(shader.original,true);
 assert.match(shader.fragmentShader,/pcPomIndex/);
 assert.ok(shader.fragmentShader.indexOf('pcPomIndex')<shader.fragmentShader.indexOf('#include <map_fragment>'));
 assert.equal(shader.uniforms.pcPomSteps.value,20);\n assert.equal(shader.uniforms.pcPomHeightMap.value,road.userData.pcHeightMap);
 assert.match(road.customProgramCacheKey(),/pc-parallax-occlusion-v1/);
});
test('graphics profile changes update live POM uniforms without recompilation',()=>{
 const road=material();configurePCParallaxOcclusion(road);
 const shader=shaderFixture();road.onBeforeCompile(shader,{});
 const ultra=getPCParallaxProfile('ultra');configurePCParallaxOcclusion(road,ultra);
 assert.equal(shader.uniforms.pcPomSteps.value,ultra.steps);
 assert.equal(shader.uniforms.pcPomScale.value,ultra.scale);\n assert.equal(shader.uniforms.pcPomHeightMap.value,road.userData.pcHeightMap);
});
test('POM is safely skipped for missing scene roots',()=>{
 assert.equal(applyPCParallaxOcclusion(null),0);
});
