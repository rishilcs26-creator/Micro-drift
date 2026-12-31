import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
class Vector3{constructor(x=0,y=0,z=0){this.set(x,y,z);}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z;}normalize(){const n=Math.sqrt(this.lengthSq())||1;return this.set(this.x/n,this.y/n,this.z/n);}toArray(){return [this.x,this.y,this.z];}}
class Color{constructor(hex=0){this.setHex(hex);}setHex(hex){this.hex=hex;return this;}copy(color){this.hex=color.hex;return this;}setRGB(r,g,b){this.rgb=[r,g,b];return this;}}
const THREE={Vector3,Color};
const makeMaterial=()=>({isMeshStandardMaterial:true,userData:{},needsUpdate:false,onBeforeCompile:null,customProgramCacheKey:null,dispose(){}});
import {createPCHeightFogState,samplePCHeightFog} from '../src/pcHeightFog.js';

test('PC height fog stays bounded and responds to weather without changing its profile envelope',()=>{
 const clear=samplePCHeightFog({profile:'high',sunHeight:.5});
 const wet=samplePCHeightFog({profile:'high',rainIntensity:1,mistIntensity:1,sunHeight:.5});
 const ultra=samplePCHeightFog({profile:'ultra',mistIntensity:.5});
 assert.ok(clear.density>0&&clear.density<.00024);
 assert.ok(wet.density>clear.density);
 assert.ok(wet.heightFalloff>=clear.heightFalloff);
 assert.ok(wet.scattering>clear.scattering);
 assert.ok(ultra.maxDistance>clear.maxDistance);
 assert.ok([clear.density,clear.heightFalloff,clear.fadeStart,clear.maxDistance,clear.scattering].every(Number.isFinite));
});

test('PC height fog shader patch includes instanced world positions and analytic height integration',()=>{
 const camera={position:new THREE.Vector3(0,2,0)};
 const state=createPCHeightFogState({THREE,camera});
 const material=makeMaterial();
 const originalCompile=()=>{};
 const originalKey=()=> 'test-material';
 material.onBeforeCompile=originalCompile;
 material.customProgramCacheKey=originalKey;
 const scene={traverse(callback){callback({material});}};
 assert.equal(state.setupObject(scene),1);
 assert.equal(state.setupObject(scene),0,'materials are patched only once');
 const shader={
  uniforms:{},
  vertexShader:'#include <common>\nvoid main(){ vec3 transformed=position; #include <project_vertex> }',
  fragmentShader:'#include <common>\nvoid main(){ #include <fog_fragment> }'
 };
 material.onBeforeCompile(shader,{});
 assert.match(shader.vertexShader,/vMacroPCHeightFogWorldPosition/);
 assert.match(shader.vertexShader,/USE_INSTANCING/);
 assert.match(shader.vertexShader,/USE_BATCHING/);
 assert.match(shader.fragmentShader,/uMacroPCHeightFogDensity/);
 assert.match(shader.fragmentShader,/macroPCFogAverageDensity/);
 assert.ok(shader.uniforms.uMacroPCHeightFogCameraPosition);
 state.update({cameraPosition:new THREE.Vector3(4,3,2),sunPosition:new THREE.Vector3(0,10,0),sunTarget:new THREE.Vector3(0,0,0),fogColor:0xabcdef,sunColor:0xffcc99,density:.0001,heightFalloff:.02,baseHeight:1,fadeStart:100,maxDistance:2400,scattering:.2});
 assert.deepEqual(state.uniforms.uMacroPCHeightFogCameraPosition.value.toArray(),[4,3,2]);
 assert.ok(Math.abs(state.uniforms.uMacroPCHeightFogSunDirection.value.y-1)<1e-8);
 assert.equal(state.uniforms.uMacroPCHeightFogDensity.value,.0001);
 assert.equal(state.uniforms.uMacroPCHeightFogMaxDistance.value,2400);
 assert.match(material.customProgramCacheKey(),/macro-pc-height-fog-v1/);
 assert.equal(state.dispose(),true);
 assert.equal(material.onBeforeCompile,originalCompile);
 assert.equal(material.customProgramCacheKey,originalKey);
 material.dispose();
});

test('PC height fog ignores unsupported material types and clamps unsafe update values',()=>{
 const camera={position:new THREE.Vector3()};
 const state=createPCHeightFogState({THREE,camera});
 const material={isMeshBasicMaterial:true,userData:{},dispose(){}};
 assert.equal(state.setupMaterial(material),false);
 state.update({density:99,heightFalloff:-5,maxDistance:Infinity,fadeStart:-20,scattering:99,cameraPosition:{x:NaN,y:Infinity,z:0}});
 assert.equal(state.uniforms.uMacroPCHeightFogDensity.value,.00024);
 assert.equal(state.uniforms.uMacroPCHeightFogFalloff.value,.006);
 assert.equal(state.uniforms.uMacroPCHeightFogFadeStart.value,20);
 assert.equal(state.uniforms.uMacroPCHeightFogScattering.value,.34);
 assert.deepEqual(state.uniforms.uMacroPCHeightFogCameraPosition.value.toArray(),[0,0,0]);
 state.dispose();
 material.dispose();
});
test('height fog is wired only into the PC scene-material lifecycle and cache graph',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(main,/createPCHeightFogState,samplePCHeightFog/);
 assert.match(main,/setWorldEnvironmentState\('pcHeightFogState',heightFogState\)/);
 assert.match(main,/getWorldEnvironmentState\('pcHeightFogState'\)\?\.update/);
 assert.match(main,/environmentBundle\.getState\('pcHeightFogState'\)\?\.dispose/);
 assert.match(main,/if\(heightFogState\)for\(const object of objects\)heightFogState\.setupObject\(object\)/);
 assert.ok(html.includes('pc-height-fog-aerial-perspective-1'));
});
