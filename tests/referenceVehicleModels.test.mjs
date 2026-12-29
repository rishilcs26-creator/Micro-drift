import test from 'node:test';
import assert from 'node:assert/strict';
import {REFERENCE_VEHICLE_MODELS,loadReferenceVehicleModel,resetVehicleWheelEntries} from '../src/referenceVehicleModels.js';

test('four supplied GLB references are mapped to the correct garage vehicles',()=>{
 assert.deepEqual(Object.keys(REFERENCE_VEHICLE_MODELS),['timeAttack','outlaw','kei','jdm']);
 assert.match(REFERENCE_VEHICLE_MODELS.timeAttack.src,/16d1b78d2c3e85729a66d387da247ff0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.outlaw.src,/5c17883cf70517e0ec16e0fef96c1622\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.kei.src,/3d286c81-54f0-488d-9c09-c9168e8a3a47_0\.glb$/);
 assert.match(REFERENCE_VEHICLE_MODELS.jdm.src,/7b8515936074d45929f7c5eb3c9fba41\.glb$/);
});

test('all reference GLBs are served from the repository vehicle asset directory',()=>{
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.ok(entry.src.startsWith('./public/models/'));
  assert.ok(entry.src.endsWith('.glb'));
  assert.ok(entry.label.length>5);
 }
});

test('mobile fallback skips the expensive supplied-GLB wheel recovery before loading assets',async()=>{
 const result=await loadReferenceVehicleModel({userData:{}},'timeAttack',{enableWheelSegmentation:false});
 assert.equal(result.loaded,false);
 assert.equal(result.reason,'pc-only-wheel-recovery');
});

test('vehicle swaps clear stale wheel animation entries before rebuilding a car',()=>{
 const wheels=[{id:1},{id:2},{id:3},{id:4}];
 assert.equal(resetVehicleWheelEntries(wheels),wheels);
 assert.equal(wheels.length,0);
});


test('each supplied GLB has four asset-specific measured wheel centres',()=>{
 for(const entry of Object.values(REFERENCE_VEHICLE_MODELS)){
  assert.deepEqual(Object.keys(entry.wheelCenters).sort(),['frontLeft','frontRight','rearLeft','rearRight']);
  for(const centre of Object.values(entry.wheelCenters)){
   assert.equal(centre.length,3);
   assert.ok(centre.every(Number.isFinite));
  }
 }
});
