import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroDriftEngine } from '../src/engine.js';

function seedSlidingCar() {
  const car = new MacroDriftEngine();
  car.reset({ x: 0, z: 0, yaw: 0 });
  car.vx = 4;
  car.vz = 15;
  car.speed = Math.hypot(car.vx, car.vz);
  return car;
}

test('handling remains consistent at 30, 60 and 120 FPS', () => {
  const run = (fps) => {
    const car = seedSlidingCar();
    const frames = fps;
    for (let i = 0; i < frames; i++) {
      car.step(1 / fps, { throttle: 0.35, steer: -0.22, handbrake: false, surface: 'asphalt' });
    }
    return car.snapshot();
  };

  const at30 = run(30);
  const at60 = run(60);
  const at120 = run(120);
  for (const key of ['x', 'z', 'vx', 'vz', 'yaw', 'lateralSpeed', 'rpm']) {
    assert.ok(Math.abs(at30[key] - at60[key]) < 1e-8, key + ' differs between 30 and 60 FPS');
    assert.ok(Math.abs(at60[key] - at120[key]) < 1e-8, key + ' differs between 60 and 120 FPS');
  }
});

test('lower-grip surfaces reduce lateral slide more slowly than asphalt', () => {
  const run = (surface) => {
    const car = seedSlidingCar();
    const initialLateralSpeed = Math.abs(car.lateralSpeed);
    car.step(1 / 60, { throttle: 0, steer: 0, handbrake: false, surface });
    return initialLateralSpeed - Math.abs(car.lateralSpeed);
  };

  const asphaltRecovery = run('asphalt');
  const paperRecovery = run('paper');
  assert.ok(asphaltRecovery > paperRecovery, 'asphalt should provide more lateral recovery than paper');
});

test('reverse countersteer rotates in the opposite yaw direction to forward steering', () => {
  const run = ({ reverse, steer }) => {
    const car = new MacroDriftEngine();
    car.reset({ x: 0, z: 0, yaw: 0 });
    car.vz = reverse ? -10 : 10;
    car.speed = 10;
    car.step(1 / 60, { throttle: 0, steer, reverse });
    return car.yaw;
  };

  const forwardYaw = run({ reverse: false, steer: 0.35 });
  const reverseYaw = run({ reverse: true, steer: 0.35 });
  assert.ok(forwardYaw < 0, 'forward steering should rotate in its expected direction');
  assert.ok(reverseYaw > 0, 'reverse steering should reverse the yaw response');
});
