import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateVehicleModelFit, getVehicleModelAsset, VEHICLE_MODEL_MANIFEST, VEHICLE_MODEL_TARGET_LENGTH } from '../src/vehicleModelManifest.js';

test('all existing garage IDs map to their original uploaded GLB slots',()=>{
  assert.deepEqual(Object.keys(VEHICLE_MODEL_MANIFEST),['timeAttack','outlaw','kei','jdm']);
  assert.equal(getVehicleModelAsset('timeAttack').assetSlot,'car_0.glb');
  assert.equal(getVehicleModelAsset('outlaw').assetSlot,'car_1.glb');
  assert.equal(getVehicleModelAsset('kei').assetSlot,'car_2.glb');
  assert.equal(getVehicleModelAsset('jdm').assetSlot,'car_3.glb');
  assert.ok(Object.values(VEHICLE_MODEL_MANIFEST).every(asset=>asset.flip===false));
});

test('model normalization turns either horizontal long axis into forward +Z and preserves proportions',()=>{
  const alongX=calculateVehicleModelFit({sizeX:2,sizeY:.6,sizeZ:.9});
  const alongZ=calculateVehicleModelFit({sizeX:.9,sizeY:.6,sizeZ:2});
  assert.equal(alongX.longAxis,'x');
  assert.equal(alongX.rotationY,Math.PI/2);
  assert.equal(alongZ.longAxis,'z');
  assert.equal(alongZ.rotationY,0);
  for(const fit of [alongX,alongZ]){
    assert.ok(Math.abs(fit.length-VEHICLE_MODEL_TARGET_LENGTH)<1e-9);
    assert.ok(fit.width>0 && fit.height>0);
  }
});

test('model fit can flip a reversed source model and rejects invalid bounds',()=>{
  const normal=calculateVehicleModelFit({sizeX:1,sizeY:.4,sizeZ:2});
  const flipped=calculateVehicleModelFit({sizeX:1,sizeY:.4,sizeZ:2,flip:true});
  assert.equal(flipped.rotationY,normal.rotationY+Math.PI);
  assert.throws(()=>calculateVehicleModelFit({sizeX:0,sizeY:.4,sizeZ:2}),RangeError);
  assert.throws(()=>getVehicleModelAsset('missing'),RangeError);
});
