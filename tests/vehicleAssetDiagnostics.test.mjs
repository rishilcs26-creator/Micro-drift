import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectVehicleAsset} from '../src/vehicleAssetDiagnostics.js';
function scene(nodes){return {traverse(fn){nodes.forEach(fn)}}}
test('counts meshes, indexed triangles, materials and unique textures',()=>{
 const tex={isTexture:true,image:{width:4096,height:2048}};
 const mesh={isMesh:true,name:'body',geometry:{index:{count:300},attributes:{position:{count:120},uv:{count:120}}},material:{map:tex,normalMap:tex}};
 const report=inspectVehicleAsset(scene([mesh]));
 assert.equal(report.meshCount,1);assert.equal(report.triangleCount,100);
 assert.equal(report.materialCount,1);assert.equal(report.textureCount,1);assert.equal(report.maxTextureDimension,4096);
});
test('detects wheel nodes and flags missing wheel naming',()=>{
 const wheel={isMesh:true,name:'front_left_wheel',geometry:{attributes:{position:{count:300},uv:{count:300}}},material:{}};
 const report=inspectVehicleAsset(scene([wheel]));
 assert.deepEqual(report.wheelNodeNames,['front_left_wheel']);
 assert.ok(!report.warnings.some(w=>w.includes('No wheel')));
});
test('reports empty scenes safely',()=>{
 const report=inspectVehicleAsset(scene([]));
 assert.equal(report.meshCount,0);assert.equal(report.triangleCount,0);
 assert.ok(report.warnings.some(w=>w.includes('No renderable meshes')));
});
test('rejects invalid scene input',()=>assert.throws(()=>inspectVehicleAsset(null),/traversable GLTF scene/));
