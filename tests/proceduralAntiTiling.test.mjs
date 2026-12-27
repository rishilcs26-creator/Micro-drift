import test from 'node:test';
import assert from 'node:assert/strict';
import {attachProceduralAntiTiling} from '../src/proceduralAntiTiling.js';
import {attachWetSurfaceEffect} from '../src/wetSurfaceMaterial.js';
function mockMaterial(){return {userData:{},onBeforeCompile(){this.baseCompileCalled=true;},customProgramCacheKey(){return 'base';}};}
const makeShader=()=>({
 uniforms:{},
 vertexShader:'#include <common>\nvoid main(){\n#include <worldpos_vertex>\n}',
 fragmentShader:'#include <common>\nvoid main(){\n#include <color_fragment>\n#include <roughnessmap_fragment>\n}'
});
test('anti-tiling adds world-space noise while retaining the PBR shader',()=>{
 const material=mockMaterial(),effect=attachProceduralAntiTiling(material),shader=makeShader();
 material.onBeforeCompile(shader,{});
 assert.equal(material.baseCompileCalled,true);
 assert.equal(material.userData.proceduralAntiTilingApplied,true);
 assert.ok(shader.vertexShader.includes('vMacroAntiTileWorldPosition = worldPosition.xyz;'));
 assert.ok(shader.fragmentShader.includes('macroAntiTileNoise'));
 assert.ok(shader.fragmentShader.includes('roughnessFactor = clamp'));
 assert.equal(shader.uniforms.uMacroAntiTileScale,effect.uniforms.macroScale);
 assert.equal(material.customProgramCacheKey(),'base|macro-drift-procedural-anti-tiling-v1');
 assert.equal(material.needsUpdate,true);
});
test('anti-tiling uniforms update without recompiling',()=>{
 const effect=attachProceduralAntiTiling(mockMaterial());
 assert.equal(effect.setColorStrength(.12),.12);
 assert.equal(effect.setColorStrength(3),.2);
 assert.equal(effect.setColorStrength(-1),0);
});
test('invalid materials are rejected and missing shader chunks fail safely',()=>{
 assert.throws(()=>attachProceduralAntiTiling(null),TypeError);
 const material=mockMaterial();attachProceduralAntiTiling(material);
 material.onBeforeCompile({uniforms:{},vertexShader:'void main(){}',fragmentShader:'void main(){}'},{});
 assert.equal(material.userData.proceduralAntiTilingApplied,false);
});
test('anti-tiling composes with wet-surface PBR without corrupting shader source',()=>{
 const material=mockMaterial();attachWetSurfaceEffect(material);attachProceduralAntiTiling(material);const shader=makeShader();
 material.onBeforeCompile(shader,{});
 assert.ok(shader.fragmentShader.includes('uMacroWetness'));
 assert.ok(shader.fragmentShader.includes('uMacroAntiTileScale'));
 assert.equal(material.customProgramCacheKey(),'base|macro-drift-wet-surface-v1|macro-drift-procedural-anti-tiling-v1');
 assert.doesNotMatch(shader.fragmentShader,/\\\\n/);
});
test('shader source contains real newlines rather than escaped line-break text',()=>{
 const material=mockMaterial();attachProceduralAntiTiling(material);const shader=makeShader();material.onBeforeCompile(shader,{});
 assert.doesNotMatch(shader.fragmentShader,/\\n/);
 assert.ok(shader.fragmentShader.includes('#include <common>\nuniform float uMacroAntiTileScale;'));
});
