import test from 'node:test';
import assert from 'node:assert/strict';
import {configurePCVolumetricSmoke,createPCVolumetricSmokeShaderPatch,getPCVolumetricSmokeProfile,updatePCVolumetricSmoke} from '../src/pcVolumetricSmoke.js';
function material(){return {isPointsMaterial:true,userData:{},needsUpdate:false,onBeforeCompile:null};}
function shader(){return {uniforms:{},vertexShader:'#include <common>\\nvoid main(){\\n#include <color_vertex>\\ngl_PointSize = size;\\n}',fragmentShader:'#include <common>\\nvoid main(){\\n#include <color_fragment>\\n}'};}
test('PC smoke quality tiers increase volumetric sampling and scattering',()=>{
 assert.ok(getPCVolumetricSmokeProfile('high').steps>getPCVolumetricSmokeProfile('standard').steps);
 assert.ok(getPCVolumetricSmokeProfile('ultra').density>getPCVolumetricSmokeProfile('high').density);\n assert.ok(getPCVolumetricSmokeProfile('ultra').turbulence>getPCVolumetricSmokeProfile('high').turbulence);
});
test('smoke shader integrates density through a bounded spherical volume',()=>{
 const patch=createPCVolumetricSmokeShaderPatch();
 assert.match(patch.fragmentBody,/smokeStep < 12/);
 assert.match(patch.fragmentBody,/smokeOpticalDepth/);
 assert.match(patch.fragmentBody,/exp\(-smokeOpticalDepth/);
 assert.match(patch.fragmentBody,/smokeLightIntegral/);\n assert.match(patch.fragmentBody,/smokeNoiseC/);\n assert.match(patch.fragmentBody,/smokeVerticalDensity/);\n assert.match(patch.fragmentHeader,/uSmokeTurbulence/);
});
test('only point materials receive the volumetric shader',()=>{
 const points=material(),mesh={isMeshStandardMaterial:true},root={traverse(fn){fn({material:points});fn({material:mesh});}};
 assert.equal(configurePCVolumetricSmoke(mesh),false);
 assert.equal(configurePCVolumetricSmoke(points),true);
});
test('shader patch adds per-particle attributes and volumetric fragment uniforms',()=>{
 const smoke=material();configurePCVolumetricSmoke(smoke,getPCVolumetricSmokeProfile('high'));
 const compiled=shader();smoke.onBeforeCompile(compiled,{});
 assert.match(compiled.vertexShader,/aSmokeAge/);
 assert.match(compiled.vertexShader,/gl_PointSize = size \* aSmokeScale/);
 assert.match(compiled.fragmentShader,/smokeVolumeAlpha/);
 assert.equal(compiled.uniforms.uSmokeRaySteps.value,8);\n assert.equal(compiled.uniforms.uSmokeTurbulence.value,getPCVolumetricSmokeProfile('high').turbulence);
 assert.match(smoke.customProgramCacheKey(),/pc-volumetric-smoke-v1/);
});
test('lighting and quality changes update live uniforms without recompilation',()=>{
 const smoke=material();configurePCVolumetricSmoke(smoke);
 const compiled=shader();smoke.onBeforeCompile(compiled,{});
 const direction={x:.3,y:.8,z:.2};updatePCVolumetricSmoke(smoke,{profile:getPCVolumetricSmokeProfile('ultra'),lightDirection:direction,lightIntensity:.65});
 assert.equal(compiled.uniforms.uSmokeRaySteps.value,12);
 assert.equal(compiled.uniforms.uSmokeDensity.value,getPCVolumetricSmokeProfile('ultra').density);\n assert.equal(compiled.uniforms.uSmokeTurbulence.value,getPCVolumetricSmokeProfile('ultra').turbulence);
 assert.equal(compiled.uniforms.uSmokeLightIntensity.value,.65);
 assert.deepEqual(compiled.uniforms.uSmokeLightDirection.value,direction);
});
test('missing or unpatched materials fail safely',()=>{
 assert.equal(updatePCVolumetricSmoke(null),false);
});
