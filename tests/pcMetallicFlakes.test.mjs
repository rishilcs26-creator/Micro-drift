import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPCMetallicFlakes,configurePCMetallicFlakes,createPCMetallicFlakeShader,getPCMetallicFlakeProfile} from '../src/pcMetallicFlakes.js';
function material({metalness=.8,clearcoat=.9}={}){return {isMeshPhysicalMaterial:true,metalness,clearcoat,userData:{},needsUpdate:false,onBeforeCompile:null};}
test('paint profiles increase flake detail and restrained clearcoat microtexture by tier',()=>{
 assert.ok(getPCMetallicFlakeProfile('high').intensity>getPCMetallicFlakeProfile('standard').intensity);
 assert.ok(getPCMetallicFlakeProfile('ultra').density>getPCMetallicFlakeProfile('high').density);
 assert.ok(getPCMetallicFlakeProfile('ultra').orangePeel>getPCMetallicFlakeProfile('high').orangePeel);
});
test('paint shader uses cellular 3D flakes, view-angle Fresnel and distance fade',()=>{
 const shader=createPCMetallicFlakeShader();
 assert.match(shader.fragmentHeader,/pcPaintCellularFlake/);
 assert.match(shader.fragmentHeader,/for\(int z=-1;z<=1;z\+\+/);
 assert.match(shader.fragmentBody,/pcFlakeFresnel/);
 assert.match(shader.fragmentBody,/pcFlakeFade/);
 assert.match(shader.fragmentBody,/totalEmissiveRadiance/);
});
test('clearcoat microtexture perturbs only the clearcoat normal path',()=>{
 const shader=createPCMetallicFlakeShader();
 assert.match(shader.clearcoatBody,/clearcoatNormal=normalize/);
 assert.match(shader.clearcoatBody,/dFdx/);
});
test('only reflective physical materials receive the paint shader',()=>{
 const paint=material(),rubber=material({metalness:.02,clearcoat:.05}),root={traverse(fn){fn({material:paint});fn({material:rubber});}};
 assert.equal(applyPCMetallicFlakes(root),1);
 assert.equal(typeof paint.onBeforeCompile,'function');
 assert.equal(rubber.onBeforeCompile,null);
});
test('shader injection adds paint uniforms and stable program cache key',()=>{
 const paint=material();configurePCMetallicFlakes(paint);
 const shader={uniforms:{},vertexShader:'#include <common>\nvoid main(){\n#include <begin_vertex>\n}',fragmentShader:'#include <common>\nvoid main(){\n#include <emissivemap_fragment>\n#include <clearcoat_normal_fragment_maps>\n}'};
 paint.onBeforeCompile(shader,{});
 assert.ok(shader.vertexShader.includes('vPcFlakeWorldPosition'));
 assert.ok(shader.fragmentShader.includes('pcPaintCellularFlake'));
 assert.ok(shader.fragmentShader.includes('pcOrangePeelNoise'));
 assert.equal(shader.uniforms.pcFlakeIntensity.value,getPCMetallicFlakeProfile().intensity);
 assert.equal(shader.uniforms.pcFlakeRadius.value,getPCMetallicFlakeProfile().flakeRadius);
 assert.match(paint.customProgramCacheKey(),/pc-cellular-fresnel-orange-peel-v2/);
});
test('profile changes update live paint uniforms without recompilation',()=>{
 const paint=material();configurePCMetallicFlakes(paint);
 const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <emissivemap_fragment>\n#include <clearcoat_normal_fragment_maps>'};
 paint.onBeforeCompile(shader,{});
 const high=getPCMetallicFlakeProfile('high');configurePCMetallicFlakes(paint,high);
 assert.equal(shader.uniforms.pcFlakeIntensity.value,high.intensity);
 assert.equal(shader.uniforms.pcFlakeDensity.value,high.density);
 assert.equal(shader.uniforms.pcOrangePeelStrength.value,high.orangePeel);
});
