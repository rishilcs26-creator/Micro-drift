import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareReferenceVehicleMaterials,updateReferenceVehicleSurfaceResponse,sampleReferenceVehicleDustFactor} from '../src/vehiclePBRFinishes.js';

class PhysicalMaterial{
 constructor(){this.isMeshPhysicalMaterial=true;this.userData={};this.roughness=1;this.metalness=0;this.clearcoat=0;this.clearcoatRoughness=1;}
 copy(source){for(const [key,value] of Object.entries(source))if(key!=='userData'&&key!=='onBeforeCompile'&&key!=='customProgramCacheKey')this[key]=value;this.userData={...(source.userData||{})};return this;}
 clone(){const copy=new PhysicalMaterial();return copy.copy(this);}
}
function fixture(){
 const map={isTexture:true,name:'original-embedded-atlas'};
 const source={name:'tripo_material',isMeshStandardMaterial:true,map,roughness:.9,metalness:0,clearcoat:0,userData:{source:'glb'},needsUpdate:false};
 let previousCalled=false;
 source.onBeforeCompile=(shader)=>{previousCalled=true;shader.uniforms.sourceHook={value:1};};
 source.customProgramCacheKey=()=>'gltf-source';
 const mesh={isMesh:true,geometry:{attributes:{position:{count:2,getY(i){return i===0?-.14:.14;}}}},material:source};
 const root={traverse(fn){fn(mesh);}};
 return {root,mesh,source,map,get previousCalled(){return previousCalled;}};
}
const THREE={MeshPhysicalMaterial:PhysicalMaterial};

test('PC vehicle finish clones and converts the one-material GLB without changing its embedded atlas',()=>{
 const f=fixture();
 const result=prepareReferenceVehicleMaterials(f.root,{THREE,vehicleId:'timeAttack'});
 assert.equal(result.applied,true);
 assert.equal(result.meshCount,1);
 assert.equal(result.materialCount,1);
 assert.equal(result.convertedCount,1);
 assert.equal(result.sourceMapsPreserved,true);
 assert.notEqual(f.mesh.material,f.source);
 assert.equal(f.mesh.material.isMeshPhysicalMaterial,true);
 assert.equal(f.mesh.material.map,f.map);
 assert.equal(f.mesh.material.roughness,.9);
 assert.equal(f.mesh.material.metalness,0);
 assert.equal(f.mesh.material.clearcoat,.29);
 assert.equal(f.source.roughness,.9);
 assert.equal(f.source.clearcoat,0);
 assert.equal(f.source.map,f.map);
});

test('vehicle surface shader composes with GLTF hooks and exposes clamped live weather uniforms',()=>{
 const f=fixture();
 prepareReferenceVehicleMaterials(f.root,{THREE,vehicleId:'jdm'});
 const material=f.mesh.material;
 const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>\n#include <roughnessmap_fragment>'};
 material.onBeforeCompile(shader);
 assert.equal(f.previousCalled,true);
 assert.equal(shader.uniforms.sourceHook.value,1);
 assert.equal(shader.uniforms.uMacroVehicleWetness.value,0);
 assert.equal(shader.uniforms.uMacroVehicleMinY.value,-.14);
 assert.ok(Math.abs(shader.uniforms.uMacroVehicleHeight.value-.28)<1e-8);
 assert.match(shader.vertexShader,/\nvarying vec3 vMacroVehicleLocalPosition/);
 assert.match(shader.vertexShader,/\nvMacroVehicleLocalPosition=transformed/);
 assert.match(shader.fragmentShader,/macroVehicleDustMask/);
 assert.match(shader.fragmentShader,/macroVehicleWet/);
 assert.doesNotMatch(shader.fragmentShader,/\\\\n/);
 assert.match(material.customProgramCacheKey(),/gltf-source\|macro-drift-asset-native-surface-v1/);
 assert.equal(updateReferenceVehicleSurfaceResponse(f.root,{wetness:2,dust:-1}),1);
 assert.equal(shader.uniforms.uMacroVehicleWetness.value,1);
 assert.equal(shader.uniforms.uMacroVehicleDust.value,0);
 updateReferenceVehicleSurfaceResponse(f.root,{wetness:.65,dust:.4});
 assert.equal(shader.uniforms.uMacroVehicleWetness.value,.65);
 assert.equal(shader.uniforms.uMacroVehicleDust.value,.4);
});

test('surface dust response follows ground type and suppresses dust in wet weather',()=>{
 const asphalt=sampleReferenceVehicleDustFactor('asphalt',0);
 const gravel=sampleReferenceVehicleDustFactor('gravel',0);
 const sand=sampleReferenceVehicleDustFactor('sand',0);
 const wetSand=sampleReferenceVehicleDustFactor('sand',1);
 assert.ok(asphalt<gravel);
 assert.ok(gravel<sand);
 assert.ok(wetSand<sand);
 assert.ok(asphalt>=0&&wetSand>=0);
});

test('invalid roots fail closed without modifying any material',()=>{
 const result=prepareReferenceVehicleMaterials(null,{THREE,vehicleId:'jdm'});
 assert.equal(result.applied,false);
 assert.equal(result.reason,'invalid-model');
 assert.equal(updateReferenceVehicleSurfaceResponse(null,{wetness:1,dust:1}),0);
});

test('loader and frame loop import the exact same surface-response module instance',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const loader=readFileSync(new URL('../src/referenceVehicleModels.js',import.meta.url),'utf8');
 const specifier="vehiclePBRFinishes.js?v=build-284-asset-native-surface-realism";
 assert.ok(main.includes(specifier));
 assert.ok(loader.includes(specifier));
});

test('PC reflection materials are rebound after GLB loading and refreshed when switching vehicles',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/Promise\.resolve\(pcFinishTarget\.userData\.referenceModelPromise\)\.then\(result=>\{if\(result\?\.loaded&&car===pcFinishTarget\)[\s\S]{0,300}bindPCVehicleReflectionMaterials/);
 assert.ok(main.includes('car=nextCar;'));
 assert.ok(main.includes('configurePCVehicleReflections(pcVehicleReflectionState,{THREE,renderer,scene,car,profile:pcVehicleReflectionProfile})'));
 assert.match(main,/car=nextCar;[\\s\\S]*?configurePCVehicleReflections\\(pcVehicleReflectionState/);
});
