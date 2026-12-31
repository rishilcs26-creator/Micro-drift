import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyReferenceVehicleAsset,validateReferenceVehicleRuntime} from '../src/vehicleRuntimeQuality.js';

const good={triangleCount:700000,uvMissingMeshCount:0,textureCount:1,maxTextureDimension:2048};
const size={width:1.62,height:1.1,length:2.24};
const pcUrl='https://example.test/models/7b8515936074d45929f7c5eb3c9fba41.glb';
const mobileUrl='https://example.test/models/mobile/7b8515936074d45929f7c5eb3c9fba41.glb';

test('classifies the original vehicle GLB as a PC hero asset',()=>{
 const result=validateReferenceVehicleRuntime(good,size,pcUrl);
 assert.equal(result.valid,true);
 assert.equal(result.pcHeroAsset,true);
 assert.equal(result.assetTier,'pc-hero');
 assert.deepEqual(result.errors,[]);
});

test('never labels a mobile LOD as a PC hero asset',()=>{
 const result=validateReferenceVehicleRuntime(good,size,mobileUrl);
 assert.equal(result.valid,true);
 assert.equal(result.pcHeroAsset,false);
 assert.equal(result.mobileLod,true);
 assert.equal(result.assetTier,'mobile-lod');
 assert.equal(result.assetSource,mobileUrl);
});

test('unknown or missing asset paths do not receive a false PC hero claim',()=>{
 assert.deepEqual(classifyReferenceVehicleAsset(null),{assetTier:'unknown',pcHeroAsset:false,mobileLod:false,assetSource:null});
});

test('rejects empty geometry before the imported model can replace fallback bodywork',()=>{
 const result=validateReferenceVehicleRuntime({...good,triangleCount:0},size,pcUrl);
 assert.equal(result.valid,false);
 assert.ok(result.errors.includes('insufficient-renderable-geometry'));
});

test('rejects implausible fitted dimensions',()=>{
 const result=validateReferenceVehicleRuntime(good,{...size,width:0.1},pcUrl);
 assert.equal(result.valid,false);
 assert.ok(result.errors.includes('fitted-vehicle-dimensions-out-of-range'));
});

test('keeps high triangle count as a warning rather than lowering PC visual quality',()=>{
 const result=validateReferenceVehicleRuntime({...good,triangleCount:1482100},size,pcUrl);
 assert.equal(result.valid,true);
 assert.ok(result.warnings.includes('high-poly-hero-asset-use-distance-lods-for-traffic'));
});

test('reports missing UVs and oversized source textures without silently binding unsafe maps',()=>{
 const result=validateReferenceVehicleRuntime({...good,uvMissingMeshCount:1,maxTextureDimension:8192},size,pcUrl);
 assert.equal(result.valid,true);
 assert.ok(result.warnings.includes('one-or-more-meshes-have-no-uvs'));
 assert.ok(result.warnings.includes('large-source-texture-may-increase-vram-pressure'));
});
