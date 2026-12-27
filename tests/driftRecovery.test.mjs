import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroDriftEngine } from '../src/engine.js';

test('releasing the handbrake restores tyre grip progressively instead of snapping the chassis',()=>{
  const car=new MacroDriftEngine();
  car.reset({x:0,z:0,yaw:0});
  car.vx=4;
  car.vz=15;
  car.speed=Math.hypot(car.vx,car.vz);

  car.step(1/60,{throttle:0,steer:0,handbrake:true});
  const lateralSpeedBeforeRelease=Math.abs(car.lateralSpeed);
  assert.ok(lateralSpeedBeforeRelease>3.5,'the setup must contain a real lateral slide');

  const firstRecoveryStep=car.step(1/60,{throttle:0,steer:0,handbrake:false});
  const firstFrameGripChange=lateralSpeedBeforeRelease-Math.abs(firstRecoveryStep.lateralSpeed);
  assert.ok(firstFrameGripChange<.2,'the first release frame must not apply an abrupt full-grip lateral impulse');

  let recovered=firstRecoveryStep;
  for(let i=0;i<36;i++)recovered=car.step(1/60,{throttle:0,steer:0,handbrake:false});
  assert.ok(Math.abs(recovered.lateralSpeed)<1.5,'normal tyre grip must return and settle the remaining slide');
  assert.equal(recovered.drifting,false,'the car must leave the active drift state after handbrake release');
});
