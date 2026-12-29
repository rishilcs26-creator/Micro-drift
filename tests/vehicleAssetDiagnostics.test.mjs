import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectVehicleAsset} from '../src/vehicleAssetDiagnostics.js';
function scene(nodes){return {traverse(fn){nodes.forEach(fn)}}}
test('counts indexed triangles and unique texture channels',()=>{
 const tex={isTexture:true,image:{width:4096,height:2048}};
 const mesh={isMesh:true,name:'body',geometry:{index:{count:300},attributes:{position:{count:120},uv:{count:120}}},material:{map:tex,normalMap:tex}};
 const report=inspectVehicleAsset(scene([mesh]));
 assert.equal(report.meshCount,1);assert.equal(report.triangleCount,100);
 assert.equal(report.materialCount,1);assert.equal(report.textureCount,1);
 assert.equal(report.maxTextureDimension,4096);assert.deepEqual(report.textureSlots,['map','normalMap']);
});
test('warns when wheel geometry is not independently addressable',()=>{
 const mesh={isMesh:true,name:'combined_vehicle',geometry:{attributes:{position:{count:300},uv:{count:300}}},material:{}};
 const report=inspectVehicleAsset(scene([mesh]));
 assert.ok(report.warnings.some(w=>w.includes('Wheel geometry is not independently addressable')));
 assert.ok(report.warnings.some(w=>w.includes('Single combined mesh')));
});
test('flags very dense hero geometry for LOD authoring',()=>{
 const mesh={isMesh:true,name:'body',geometry:{index:{count:3900000},attributes:{position:{count:1300000},uv:{count:1300000}}},material:{}};
 const report=inspectVehicleAsset(scene([mesh]));
 assert.equal(report.triangleCount,1300000);
 assert.ok(report.warnings.some(w=>w.includes('distance-based LODs')));
});
test('reports empty scenes and rejects invalid inputs',()=>{
 assert.equal(inspectVehicleAsset(scene([])).meshCount,0);
 assert.throws(()=>inspectVehicleAsset(null),/traversable GLTF scene/);
});
