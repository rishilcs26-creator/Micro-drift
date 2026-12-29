import test from 'node:test';
import assert from 'node:assert/strict';
import {validateReferenceVehicleRuntime} from '../src/vehicleRuntimeQuality.js';

const good={triangleCount:700000,uvMissingMeshCount:0,textureCount:1,maxTextureDimension:2048};
const size={width:1.62,height:1.1,length:2.24};

test('accepts a fitted high-poly PC hero car and reports its dimensions',()=>{
 const result=validateReferenceVehicleRuntime(good,size);
 assert.equal(result.valid,true);
 assert.equal(result.pcHeroAsset,true);
 assert.deepEqual(result.errors,[]);
});

test('rejects empty geometry before the imported model can replace fallback bodywork',()=>{
 const result=validateReferenceVehicleRuntime({...good,triangleCount:0},size);
 assert.equal(result.valid,false);
 assert.ok(result.errors.includes('insufficient-renderable-geometry'));
});

test('rejects implausible fitted dimensions',()=>{
 const result=validateReferenceVehicleRuntime(good,{...size,width:0.1});
 assert.equal(result.valid,false);
 assert.ok(result.errors.includes('fitted-vehicle-dimensions-out-of-range'));
});

test('keeps high triangle count as a warning rather than lowering PC visual quality',()=>{
 const result=validateReferenceVehicleRuntime({...good,triangleCount:1482100},size);
 assert.equal(result.valid,true);
 assert.ok(result.warnings.includes('high-poly-hero-asset-use-distance-lods-for-traffic'));
});

test('reports missing UVs and oversized source textures without silently binding unsafe maps',()=>{
 const result=validateReferenceVehicleRuntime({...good,uvMissingMeshCount:1,maxTextureDimension:8192},size);
 assert.equal(result.valid,true);
 assert.ok(result.warnings.includes('one-or-more-meshes-have-no-uvs'));
 assert.ok(result.warnings.includes('large-source-texture-may-increase-vram-pressure'));
});
