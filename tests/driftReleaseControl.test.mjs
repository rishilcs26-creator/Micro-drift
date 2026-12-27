import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroDriftEngine } from '../src/engine.js';

test('throttle reapplication after handbrake release remains stable', () => {
  const car = new MacroDriftEngine();
  car.reset({ x: 0, z: 0, yaw: 0 });
  car.vx = 3.2;
  car.vz = 12;
  car.speed = Math.hypot(car.vx, car.vz);

  for (let i = 0; i < 24; i++) {
    car.step(1 / 60, { throttle: 0.18, steer: -0.28, handbrake: true, surface: 'asphalt' });
  }
  assert.equal(car.drifting, true, 'handbrake should establish a drift before release');
  const releaseSlip = Math.abs(car.lateralSpeed);

  for (let i = 0; i < 90; i++) {
    car.step(1 / 60, { throttle: 0.62, steer: 0.12, handbrake: false, surface: 'asphalt' });
    for (const key of ['x', 'z', 'vx', 'vz', 'yaw', 'speed', 'lateralSpeed', 'rpm']) {
      assert.ok(Number.isFinite(car[key]), key + ' must remain finite after throttle reapplication');
    }
  }

  assert.equal(car.drifting, false, 'drift state should clear after releasing the handbrake');
  assert.ok(car.speed > 0.1, 'the car should continue moving under reapplied throttle');
  assert.ok(Number.isFinite(releaseSlip), 'release slip should be a finite baseline');
});

test('countersteer input remains player-controlled during a sustained handbrake slide', () => {
  const car = new MacroDriftEngine();
  car.reset({ x: 0, z: 0, yaw: 0 });
  car.vx = 4;
  car.vz = 14;
  car.speed = Math.hypot(car.vx, car.vz);

  car.step(1 / 60, { throttle: 0.25, steer: -0.35, handbrake: true, surface: 'asphalt' });
  const firstYaw = car.yaw;
  for (let i = 0; i < 20; i++) {
    car.step(1 / 60, { throttle: 0.25, steer: 0.35, handbrake: true, surface: 'asphalt' });
  }

  assert.equal(car.drifting, true, 'the player should retain control of the active slide');
  assert.notEqual(car.yaw, firstYaw, 'changing countersteer input should change vehicle heading');
  assert.ok(Number.isFinite(car.slipAngle), 'slip angle should remain finite while countersteering');
});
