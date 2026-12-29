import test from 'node:test';
import assert from 'node:assert/strict';
import {applyValidatedVehiclePBRTextures} from '../src/vehiclePBRMaterialBinding.js';

const manifest=()=>({
 schema_version:1,generator:'AITextured PBR Texture Generator',input_count:1,
 normal_map_convention:'directx',
 maps:{albedo:true,normal:true,roughness:true,ambient_occlusion:true,metallic:true,height:true,orm:true},
 orm_channels:{r:'ambient_occlusion',g:'roughness',b:'metallic'}
});
const textureInfo=()=>({vehicleId:'timeAttack',uvLayoutVerified:true,dimensions:Object.fromEntries(['albedo','normal','roughness','ambient_occlusion','metallic','height'].map(k=>[k,[1024,1024]]))});
const makeRoot=()=>{
 const attrs={uv:{name:'uv'}};
 const material={normalScale:{x:1,y:1,set(x,y){this.x=x;this.y=y;}},needsUpdate:false};
 const mesh={isMesh:true,geometry:{attributes:attrs,setAttribute(k,v){this.attributes[k]=v;}},material};
 return {mesh,traverse(fn){fn(mesh);}};
};
const textures=()=>Object.fromEntries(['albedo','normal','roughness','ambient_occlusion','metallic','height'].map(k=>[k,{isTexture:true,colorSpace:null}]));

test('binds verified maps to physical material slots and configures data colour spaces',()=>{
 const root=makeRoot(),maps=textures();
 const result=applyValidatedVehiclePBRTextures(root,{manifest:manifest(),textures:maps,textureInfo: textureInfo(),vehicleId:'timeAttack',THREE:{SRGBColorSpace:'srgb',NoColorSpace:'linear'}});
 assert.equal(result.applied,true);
 assert.equal(root.mesh.material.map,maps.albedo);
 assert.equal(root.mesh.material.normalMap,maps.normal);
 assert.equal(root.mesh.material.roughnessMap,maps.roughness);
 assert.equal(root.mesh.material.aoMap,maps.ambient_occlusion);
 assert.equal(root.mesh.material.metalnessMap,maps.metallic);
 assert.equal(root.mesh.material.bumpMap,maps.height);
 assert.equal(maps.albedo.colorSpace,'srgb');
 assert.equal(maps.normal.colorSpace,'linear');
 assert.deepEqual(root.mesh.geometry.attributes.uv2,root.mesh.geometry.attributes.uv);
 assert.equal(root.mesh.material.normalScale.y,-1);
 assert.equal(result.materialCount,1);
});

test('refuses to modify materials when UV compatibility is not verified',()=>{
 const root=makeRoot(),before=root.mesh.material.map;
 const info=textureInfo();info.uvLayoutVerified=false;
 const result=applyValidatedVehiclePBRTextures(root,{manifest:manifest(),textures:textures(),textureInfo:info,vehicleId:'timeAttack'});
 assert.equal(result.applied,false);
 assert.equal(result.reason,'validation-failed');
 assert.equal(root.mesh.material.map,before);
});

test('refuses incomplete texture sets and does not claim an application',()=>{
 const root=makeRoot(),maps=textures();delete maps.height;
 const result=applyValidatedVehiclePBRTextures(root,{manifest:manifest(),textures:maps,textureInfo:textureInfo(),vehicleId:'timeAttack'});
 assert.equal(result.applied,false);
 assert.equal(result.reason,'missing-texture:height');
});
