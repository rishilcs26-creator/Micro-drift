import test from 'node:test';
import assert from 'node:assert/strict';
import {validateVehiclePBRPackage,unpackVehicleORMPixel} from '../src/vehiclePBRPackageValidation.js';

const manifest=()=>({
 schema_version:1,generator:'AITextured PBR Texture Generator',input_count:1,
 normal_map_convention:'opengl',
 maps:{albedo:true,normal:true,roughness:true,ambient_occlusion:true,metallic:true,height:true,orm:true},
 orm_channels:{r:'ambient_occlusion',g:'roughness',b:'metallic'},
 parameters:{metallic:0}
});
const textureInfo=()=>({
 vehicleId:'timeAttack',uvLayoutVerified:true,
 dimensions:{albedo:[2688,1512],normal:[2688,1512],roughness:[2688,1512],ambient_occlusion:[2688,1512],metallic:[2688,1512],height:[2688,1512]}
});

test('accepts only a complete, convention-labelled package explicitly matched to the target UV mesh',()=>{
 const result=validateVehiclePBRPackage(manifest(),textureInfo(),'timeAttack');
 assert.equal(result.valid,true);
 assert.deepEqual(result.errors,[]);
 assert.ok(result.warnings.includes('generator-metallic-parameter-is-zero'));
});

test('rejects generated turntable images when UV compatibility is not confirmed',()=>{
 const info=textureInfo();info.uvLayoutVerified=false;
 const result=validateVehiclePBRPackage(manifest(),info,'timeAttack');
 assert.equal(result.valid,false);
 assert.ok(result.errors.includes('uv-layout-not-verified-for-target-mesh'));
});

test('rejects wrong vehicle identity, missing maps and unknown normal convention',()=>{
 const data=manifest();data.maps.normal=false;data.normal_map_convention='Not verified';
 const result=validateVehiclePBRPackage(data,textureInfo(),'jdm');
 assert.ok(result.errors.includes('missing-map:normal'));
 assert.ok(result.errors.includes('normal-map-convention-unverified'));
 assert.ok(result.errors.includes('vehicle-identity-mismatch'));
});

test('rejects inconsistent texture dimensions and incorrect ORM channel metadata',()=>{
 const data=manifest();data.orm_channels.g='metallic';
 const info=textureInfo();info.dimensions.normal=[1024,1024];
 const result=validateVehiclePBRPackage(data,info,'timeAttack');
 assert.ok(result.errors.includes('unsupported-orm-channel-layout'));
 assert.ok(result.errors.includes('texture-dimensions-mismatch'));
});

test('unpacks ORM channels in AO, roughness, metallic order',()=>{
 assert.deepEqual(unpackVehicleORMPixel([255,128,0,255]),{ao:1,roughness:128/255,metallic:0});
 assert.equal(unpackVehicleORMPixel([1]),null);
});
