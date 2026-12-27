import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FULL_SCALE_VEHICLE_SPECS,
  getFullScaleVehicleSpec,
  validateFullScaleVehicleSpec
} from '../src/fullScaleVehicleSpecs.js';

test('all four existing garage slots have provisional full-scale SI specifications', () => {
  assert.deepEqual(Object.keys(FULL_SCALE_VEHICLE_SPECS).sort(), ['jdm', 'kei', 'outlaw', 'timeAttack']);
  for (const [id, spec] of Object.entries(FULL_SCALE_VEHICLE_SPECS)) {
    assert.equal(spec.id, id);
    assert.equal(validateFullScaleVehicleSpec(spec).valid, true, id);
    assert.ok(spec.massKg >= 900 && spec.massKg <= 1900, id + ' mass must be full-size vehicle scale');
    assert.ok(spec.wheelbaseM >= 2.25 && spec.wheelbaseM <= 3.1, id + ' wheelbase must be full-size');
    assert.ok(spec.wheelRadiusM >= 0.29 && spec.wheelRadiusM <= 0.37, id + ' wheel radius must be full-size');
    assert.equal(spec.provisional, true, 'asset inspection and calibration must precede final approval');
  }
});

test('existing GLB asset slots remain mapped without renaming the garage IDs', () => {
  assert.equal(getFullScaleVehicleSpec('timeAttack').assetSlot, 'car_0.glb');
  assert.equal(getFullScaleVehicleSpec('outlaw').assetSlot, 'car_1.glb');
  assert.equal(getFullScaleVehicleSpec('kei').assetSlot, 'car_2.glb');
  assert.equal(getFullScaleVehicleSpec('jdm').assetSlot, 'car_3.glb');
});

test('full-scale specifications are immutable and unknown IDs fail clearly', () => {
  const spec = getFullScaleVehicleSpec('jdm');
  assert.ok(Object.isFrozen(spec));
  assert.throws(() => getFullScaleVehicleSpec('missing'), RangeError);
  assert.throws(() => { spec.massKg = 1.15; }, TypeError);
});

test('validator rejects miniature-scale mass and malformed dimensions', () => {
  const invalid = {
    ...getFullScaleVehicleSpec('kei'),
    massKg: 1.15, wheelbaseM: Number.NaN, wheelRadiusM: -0.28, drivetrain: 'MAGIC'
  };
  const result = validateFullScaleVehicleSpec(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes('massKg')));
  assert.ok(result.errors.some(error => error.includes('wheelbaseM')));
  assert.ok(result.errors.some(error => error.includes('wheelRadiusM')));
  assert.ok(result.errors.some(error => error.includes('drivetrain')));
});

test('validator handles null, arrays and missing asset slots safely', () => {
  assert.equal(validateFullScaleVehicleSpec(null).valid, false);
  assert.equal(validateFullScaleVehicleSpec([]).valid, false);
  const invalid = { ...getFullScaleVehicleSpec('outlaw'), assetSlot: '../car.glb' };
  assert.equal(validateFullScaleVehicleSpec(invalid).valid, false);
});

test('all provisional car concepts have distinct handling-relevant baselines', () => {
  const specs = Object.values(FULL_SCALE_VEHICLE_SPECS);
  assert.equal(new Set(specs.map(spec => spec.massKg)).size, 4);
  assert.equal(new Set(specs.map(spec => spec.wheelbaseM)).size, 4);
  assert.equal(new Set(specs.map(spec => spec.powerKw)).size, 4);
});
