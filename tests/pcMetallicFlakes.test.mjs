import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPCMetallicFlakes,configurePCMetallicFlakes,createPCMetallicFlakeShader,getPCMetallicFlakeProfile} from '../src/pcMetallicFlakes.js';
function material({metalness=.8,clearcoat=.9}={}){
 return {isMeshPhysicalMaterial:true,metalness,clearcoat,userData:{},needsUpdate:false,onBeforeCompile:null};
}
test('PC metallic flake profiles increase detail and intensity by tier',()=>{
 assert.ok(getPCMetallicFlakeProfile('high').intensity>getPCMetallicFlakeProfile('standard').intensity);
 assert.ok(getPCMetallicFlakeProfile('ultra').density>getPCMetallicFlakeProfile('high').density);
});
test('flake shader uses world-space cells and grazing-angle glints',()=>{
 const shader=createPCMetallicFlakeShader();
 assert.match(shader.vertexBody,/modelMatrix/);
 assert.match(shader.fragmentBody,/pcFlakeFacing/);
 assert.match(shader.fragmentBody,/totalEmissiveRadiance/);
});
test('only reflective physical materials receive the shader patch',()=>{
 const paint=material(),rubber=material({metalness:.02,clearcoat:.05}),root={traverse(fn){fn({material:paint});fn({material:rubber});}};
 assert.equal(applyPCMetallicFlakes(root),1);
 assert.equal(typeof paint.onBeforeCompile,'function');
 assert.equal(rubber.onBeforeCompile,null);
});
test('shader injection adds uniforms and stable program cache key',()=>{
 const paint=material();configurePCMetallicFlakes(paint);
 const shader={uniforms:{},vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n}',fragmentShader:'#include <common>\nvoid main(){\n#include <emissivemap_fragment>\n}'};
 paint.onBeforeCompile(shader,{});
 assert.ok(shader.vertexShader.includes('vPcFlakeWorldPosition'));
 assert.ok(shader.fragmentShader.includes('pcFlakeGlint'));
 assert.equal(shader.uniforms.pcFlakeIntensity.value,getPCMetallicFlakeProfile().intensity);
 assert.match(paint.customProgramCacheKey(),/pc-clearcoat-flakes-v1/);
});
test('profile changes update live shader uniforms without recompilation',()=>{
 const paint=material();configurePCMetallicFlakes(paint);
 const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <emissivemap_fragment>'};
 paint.onBeforeCompile(shader,{});
 const high=getPCMetallicFlakeProfile('high');configurePCMetallicFlakes(paint,high);
 assert.equal(shader.uniforms.pcFlakeIntensity.value,high.intensity);
 assert.equal(shader.uniforms.pcFlakeDensity.value,high.density);
});
