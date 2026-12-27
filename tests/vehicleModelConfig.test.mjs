import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { VEHICLE_MODEL_ASSETS, vehicleModelRotationY, vehicleModelScale, vehicleModelIsRenderable } from '../src/vehicleModelConfig.js';
test('each selectable vehicle maps to its uploaded GLB', () => {
  assert.deepEqual(Object.keys(VEHICLE_MODEL_ASSETS), ['timeAttack', 'outlaw', 'kei', 'jdm']);
  assert.deepEqual(Object.values(VEHICLE_MODEL_ASSETS).map(model => model.url), ['./assets/cars/car_0.glb', './assets/cars/car_1.glb', './assets/cars/car_2.glb', './assets/cars/car_3.glb']);
});
test('X-longitudinal assets rotate into the game Z axis', () => {
  assert.equal(vehicleModelRotationY('timeAttack'), Math.PI / 2);
  assert.equal(vehicleModelRotationY('outlaw'), 0);
  assert.equal(vehicleModelRotationY('kei'), 0);
  assert.equal(vehicleModelRotationY('jdm'), Math.PI / 2);
  assert.equal(vehicleModelRotationY('missing'), 0);
});
test('horizontal scaling preserves proportions and rejects invalid bounds', () => {
  assert.equal(vehicleModelScale({ x: 4, z: 2 }), 2.05 / 4);
  assert.equal(vehicleModelScale({ x: 2, z: 4 }), 2.05 / 4);
  assert.throws(() => vehicleModelScale({ x: 0, z: 2 }), /positive finite/);
  assert.throws(() => vehicleModelScale({ x: Infinity, z: 2 }), /positive finite/);
});
test('target vehicle length must be positive and finite', () => {
  for (const target of [0, -1, NaN, Infinity, -Infinity]) {
    assert.throws(() => vehicleModelScale({ x: 2, z: 4 }, target), /target length must be a positive finite number/);
  }
  assert.equal(vehicleModelScale({ x: 2, z: 4 }, 3), .75);
});
test('computed scale must remain positive and finite for extreme source bounds', () => {
  assert.throws(() => vehicleModelScale({ x: Number.MIN_VALUE, z: Number.MIN_VALUE }), /scale must be a positive finite number/);
  const tinyScale = vehicleModelScale({ x: Number.MAX_VALUE, z: Number.MAX_VALUE });
  assert.ok(Number.isFinite(tinyScale) && tinyScale > 0);
});
test('each uploaded GLB declares its required compression and texture extensions', () => {
  for (let index = 0; index < 4; index++) {
    const path = fileURLToPath(new URL(`../assets/cars/car_${index}.glb`, import.meta.url));
    const bytes = readFileSync(path);
    assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
    assert.equal(bytes.readUInt32LE(4), 2);
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    const jsonLength = bytes.readUInt32LE(12);
    assert.equal(bytes.toString('ascii', 16, 20), 'JSON');
    const document = JSON.parse(bytes.toString('utf8', 20, 20 + jsonLength));
    assert.ok(document.extensionsRequired.includes('EXT_meshopt_compression'));
    assert.ok(document.extensionsRequired.includes('EXT_texture_webp'));
    assert.ok(document.extensionsRequired.includes('KHR_mesh_quantization'));
    assert.ok(document.bufferViews.some(view => view.extensions?.EXT_meshopt_compression));
  }
});

test('imported vehicle bounds require a mesh and positive finite dimensions on all axes', () => {
  assert.equal(vehicleModelIsRenderable({ x: 2, y: 1, z: 4 }, 1), true);
  assert.equal(vehicleModelIsRenderable({ x: 2, y: 0, z: 4 }, 1), false);
  assert.equal(vehicleModelIsRenderable({ x: 2, y: NaN, z: 4 }, 1), false);
  assert.equal(vehicleModelIsRenderable({ x: 2, y: Infinity, z: 4 }, 1), false);
  assert.equal(vehicleModelIsRenderable({ x: 2, y: 1, z: 4 }, 0), false);
  assert.equal(vehicleModelIsRenderable({ x: 2, y: 1, z: 4 }, 1.5), false);
});
