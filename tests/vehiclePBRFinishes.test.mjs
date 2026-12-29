import test from 'node:test';
import assert from 'node:assert/strict';
import {applyReferenceVehiclePBRFinishes,getReferenceVehiclePBRFinish} from '../src/vehiclePBRFinishes.js';

function material(){
 const map={name:'embedded-glb-colour'};
 return {map,metalness:0,roughness:.9,clearcoat:0,clearcoatRoughness:.2,envMapIntensity:1,needsUpdate:false,
  clone(){return {...this,clone:this.clone};}};
}
function mesh(name,mat){
 return {name,isMesh:true,material:mat};
}
test('all four supplied cars receive distinct, bounded automotive paint profiles',()=>{
 for(const id of ['timeAttack','outlaw','kei','jdm']){
  const profile=getReferenceVehiclePBRFinish(id);
  assert.ok(profile.paint.clearcoat>=.88&&profile.paint.clearcoat<=.96);
  assert.ok(profile.paint.roughness>=.28&&profile.paint.roughness<=.36);
  assert.ok(profile.paint.metalness>=.15&&profile.paint.metalness<=.25);
  assert.ok(profile.wheel.roughness>=.7&&profile.wheel.roughness<=.85);
 }
 assert.notEqual(getReferenceVehiclePBRFinish('kei').paint.roughness,getReferenceVehiclePBRFinish('jdm').paint.roughness);
});
test('applies clear-coat paint to the body and independent satin finishes to recovered wheels',()=>{
 const bodyMaterial=material(),wheelMaterial=material();
 const body=mesh('body',bodyMaterial),wheel=mesh('frontWheelNode',wheelMaterial);
 const model={traverse(fn){fn(body);}};
 const chassis={getObjectByName(name){return name==='frontWheelNode'?wheel:null;}};
 const result=applyReferenceVehiclePBRFinishes(model,chassis,['frontWheelNode'],'jdm');
 assert.equal(result.applied,true);
 assert.equal(result.bodyMaterials,1);
 assert.equal(result.wheelMaterials,1);
 assert.equal(bodyMaterial.clearcoat,.94);
 assert.equal(bodyMaterial.roughness,.3);
 assert.equal(wheel.material.clearcoat,.06);
 assert.equal(wheel.material.roughness,.75);
 assert.notEqual(wheel.material,bodyMaterial);
 assert.equal(bodyMaterial.map.name,'embedded-glb-colour');
 assert.equal(wheel.material.map.name,'embedded-glb-colour');
 assert.equal(result.sourceMapsPreserved,true);
});
test('missing recovered wheels are reported without failing the body finish',()=>{
 const body=mesh('body',material());
 const result=applyReferenceVehiclePBRFinishes({traverse(fn){fn(body);}},{getObjectByName(){return null;}},['missing'],'timeAttack');
 assert.equal(result.applied,true);
 assert.equal(result.skippedWheelMaterials,1);
});
test('invalid model roots are rejected without mutation',()=>{
 const result=applyReferenceVehiclePBRFinishes(null,null,[],'jdm');
 assert.equal(result.applied,false);
 assert.equal(result.reason,'invalid-model');
});
