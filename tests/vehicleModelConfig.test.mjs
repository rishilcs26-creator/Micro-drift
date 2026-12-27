import test from 'node:test';
import assert from 'node:assert/strict';
import { VEHICLE_MODEL_ASSETS, vehicleModelRotationY, vehicleModelScale } from '../src/vehicleModelConfig.js';

test('each selectable vehicle maps to its matching uploaded GLB', () => {
  assert.deepEqual(Object.keys(VEHICLE_MODEL_ASSETS), ['timeAttack', 'outlaw', 'kei', 'jdm']);
  assert.deepEqual(Object.values(VEHICLE_MODEL_ASSETS).map(model => model.url), [
    './assets/cars/car_0.glb',
    './assets/cars/car_1.glb',
    './assets/cars/car_2.glb',
    './assets/cars/car_3.glb'
  ]);
});

test('models with their long axis on X rotate into the game longitudinal Z axis', () => {
  assert.equal(vehicleModelRotationY('timeAttack'), Math.PI / 2);
  assert.equal(vehicleModelRotationY('outlaw'), 0);
  assert.equal(vehicleModelRotationY('kei'), 0);
  assert.equal(vehicleModelRotationY('jdm'), Math.PI / 2);
  assert.equal(vehicleModelRotationY('unknown'), 0);
});

test('model scaling uses the longer horizontal dimension and preserves proportions', () => {
  assert.equal(vehicleModelScale({ x: 4, z: 2 }), 2.05 / 4);
  assert.equal(vehicleModelScale({ x: 2, z: 4 }), 2.05 / 4);
  assert.throws(() => vehicleModelScale({ x: 0, z: 2 }), /positive finite/);
});
