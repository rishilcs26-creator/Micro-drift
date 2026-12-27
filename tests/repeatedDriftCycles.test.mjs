import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroDriftEngine } from '../src/engine.js';

test('repeated handbrake drift cycles recover grip without stale drift state', () => {
  const car = new MacroDriftEngine();
  car.reset({ x: 0, z: 0, yaw: 0 });
  car.vx = 3.5;
  car.vz = 13;
  car.speed = Math.hypot(car.vx, car.vz);

  for (let cycle = 0; cycle < 4; cycle++) {
    for (let frame = 0; frame < 18; frame++) {
      car.step(1 / 60, {
        throttle: 0.28,
        steer: cycle % 2 === 0 ? -0.3 : 0.3,
        handbrake: true,
        surface: 'asphalt'
      });
      assert.equal(car.drifting, true, 'handbrake should keep drift state active');
    }

    for (let frame = 0; frame < 36; frame++) {
      car.step(1 / 60, {
        throttle: 0.4,
        steer: 0,
        handbrake: false,
        surface: 'asphalt'
      });
    }

    assert.equal(car.drifting, false, 'drift state should clear on every release');
    for (const key of ['x', 'z', 'vx', 'vz', 'yaw', 'speed', 'lateralSpeed', 'rpm']) {
      assert.ok(Number.isFinite(car[key]), key + ' must remain finite across repeated drift cycles');
    }
  }

  assert.ok(car.speed > 0, 'the player should retain forward movement through repeated cycles');
});
