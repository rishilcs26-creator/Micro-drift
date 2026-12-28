import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { FULL_SCALE_VEHICLE_SPECS } from '../src/fullScaleVehicleSpecs.js';
import { VEHICLE_MODEL_MANIFEST } from '../src/vehicleModelManifest.js';

const root=resolve(process.cwd(),'assets/vehicles');

test('all four uploaded GLB files are valid GLB 2.0 assets with required compression extensions',()=>{
  for(let index=0;index<4;index++){
    const file=resolve(root,'car_'+index+'.glb');
    const bytes=readFileSync(file);
    assert.ok(statSync(file).size>4_000_000,'full-detail model must be present: '+file);
    assert.equal(bytes.toString('ascii',0,4),'glTF');
    assert.equal(bytes.readUInt32LE(4),2);
    assert.equal(bytes.readUInt32LE(8),bytes.length);
    const jsonLength=bytes.readUInt32LE(12);
    assert.equal(bytes.readUInt32LE(16),0x4e4f534a);
    const gltf=JSON.parse(bytes.toString('utf8',20,20+jsonLength).trim());
    assert.equal(gltf.asset.version,'2.0');
    for(const extension of ['EXT_meshopt_compression','EXT_texture_webp','KHR_mesh_quantization']){
      assert.ok(gltf.extensionsRequired.includes(extension),extension+' must be supported by the runtime loader');
    }
    assert.equal(gltf.nodes.length,1,'uploaded model is one combined scene node');
    assert.equal(gltf.meshes.length,1,'uploaded model is one combined mesh');
    assert.equal(gltf.materials.length,1,'uploaded model uses one source material');
  }
});

test('vehicle physics specs and runtime model manifest reference the same source slots',()=>{
  for(const [id,spec] of Object.entries(FULL_SCALE_VEHICLE_SPECS)){
    assert.equal(VEHICLE_MODEL_MANIFEST[id].assetSlot,spec.assetSlot);
  }
});
