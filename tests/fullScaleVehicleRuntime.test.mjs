import test from 'node:test';
import assert from 'node:assert/strict';
import { createFullScaleVehicleRuntimeConfig } from '../src/fullScaleVehicleRuntime.js';
import { FULL_SCALE_VEHICLE_SPECS } from '../src/fullScaleVehicleSpecs.js';

const garage = { mass:1.15, peakTorque:.155, maxSpeed:18.5, brakeForce:27, maxLateralGrip:1.35 };

test('runtime profiles translate each SI chassis into the existing world-unit scale', () => {
  for (const spec of Object.values(FULL_SCALE_VEHICLE_SPECS)) {
    const config = createFullScaleVehicleRuntimeConfig(spec, garage);
    assert.ok(config.mass > 0 && config.wheelbase > 1 && config.trackWidth > .7);
    assert.ok(config.wheelRadius > .14 && config.cgHeight > .2);
    assert.equal(config.drivetrain, spec.drivetrain);
    assert.ok(config.brakeForce > 0 && config.peakTorque > 0 && config.maxSpeed > 0);
  }
});

test('front and rear drive layouts use the correct static driven-axle load share', () => {
  const kei = createFullScaleVehicleRuntimeConfig(FULL_SCALE_VEHICLE_SPECS.kei, garage);
  const jdm = createFullScaleVehicleRuntimeConfig(FULL_SCALE_VEHICLE_SPECS.jdm, garage);
  assert.ok(kei.drivenAxleGripFactor > 1, 'front-heavy FWD should benefit from its front axle load');
  assert.ok(jdm.drivenAxleGripFactor < 1, 'rear drive on a front-heavy chassis should be traction-limited');
});

test('AWD receives both axles and unknown drivetrain remains explicitly unresolved', () => {
  const base = FULL_SCALE_VEHICLE_SPECS.timeAttack;
  const awd = createFullScaleVehicleRuntimeConfig({...base, drivetrain:'AWD'}, garage);
  const unresolved = createFullScaleVehicleRuntimeConfig(base, garage);
  assert.equal(awd.drivenAxleGripFactor, 1);
  assert.equal(unresolved.drivetrain, 'TBD');
  assert.equal(unresolved.drivenAxleGripFactor, 1);
});

test('runtime conversion rejects malformed vehicle physics data', () => {
  assert.throws(() => createFullScaleVehicleRuntimeConfig({...FULL_SCALE_VEHICLE_SPECS.kei, wheelbaseM:0}, garage), RangeError);
  assert.throws(() => createFullScaleVehicleRuntimeConfig(null, garage), TypeError);
});
