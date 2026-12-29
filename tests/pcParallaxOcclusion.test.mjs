import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPCParallaxOcclusion,configurePCParallaxOcclusion,createPCParallaxFragmentPatch,createPCParallaxUniformPatch,getPCParallaxProfile} from '../src/pcParallaxOcclusion.js';
function material(heightMap={isTexture:true}){
 return {isMeshStandardMaterial:true,map:{isTexture:true},userData:{pcHeightMap:heightMap},needsUpdate:false,onBeforeCompile:null};
}
const shaderFixture=()=>({uniforms:{},fragmentShader:'#include <common>\\n#include <uv_pars_fragment>\\nvoid main(){\\n#include <map_fragment>\\n}'});
test('PC POM profiles scale ray steps and depth by graphics quality',()=>{
 assert.ok(getPCParallaxProfile('high').steps>getPCParallaxProfile('standard').steps);
 assert.ok(getPCParallaxProfile('ultra').scale>getPCParallaxProfile('high').scale);
});
test('POM uses a dedicated height texture and bounded ray traversal',()=>{
 const patch=createPCParallaxFragmentPatch();
 assert.match(patch,/pcPomIndex < 32/);
 assert.match(patch,/pcPomViewTS/);
 assert.match(patch,/pcPomBlend/);
 assert.match(patch,/texture2D\\(pcPomHeightMap/);
 assert.doesNotMatch(patch,/texture2D\\(map,/);
 assert.match(createPCParallaxUniformPatch(),/uniform sampler2D pcPomHeightMap/);
});
test('POM is skipped unless both a colour map and explicit height map exist',()=>{
 const road=material(),withoutHeight=material(null),withoutColor={isMeshStandardMaterial:true,userData:{pcHeightMap:{isTexture:true}}};
 const root={traverse(fn){fn({material:road});fn({material:withoutHeight});fn({material:withoutColor});}};
 assert.equal(applyPCParallaxOcclusion(root),0);
 assert.equal(configurePCParallaxOcclusion(road),true);
 assert.equal(configurePCParallaxOcclusion(withoutHeight),false);
 assert.equal(configurePCParallaxOcclusion(withoutColor),false);
});
test('shader patch preserves callbacks and binds the explicit height texture',()=>{
 const road=material();road.onBeforeCompile=shader=>{shader.original=true;};
 configurePCParallaxOcclusion(road,getPCParallaxProfile('high'));
 const shader=shaderFixture();road.onBeforeCompile(shader,{});
 assert.equal(shader.original,true);
 assert.match(shader.fragmentShader,/pcPomIndex/);
 assert.ok(shader.fragmentShader.indexOf('pcPomIndex')<shader.fragmentShader.indexOf('#include <map_fragment>'));
 assert.equal(shader.uniforms.pcPomSteps.value,20);
 assert.equal(shader.uniforms.pcPomHeightMap.value,road.userData.pcHeightMap);
 assert.match(road.customProgramCacheKey(),/pc-parallax-occlusion-v1/);
});
test('graphics profile changes update live POM uniforms without recompilation',()=>{
 const road=material();configurePCParallaxOcclusion(road);
 const shader=shaderFixture();road.onBeforeCompile(shader,{});
 const ultra=getPCParallaxProfile('ultra');configurePCParallaxOcclusion(road,ultra);
 assert.equal(shader.uniforms.pcPomSteps.value,ultra.steps);
 assert.equal(shader.uniforms.pcPomScale.value,ultra.scale);
 assert.equal(shader.uniforms.pcPomHeightMap.value,road.userData.pcHeightMap);
});
test('POM is safely skipped for missing scene roots',()=>{
 assert.equal(applyPCParallaxOcclusion(null),0);
});
