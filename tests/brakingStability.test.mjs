import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroDriftEngine } from '../src/engine.js';

function seedCar({speed=18,reverse=false}={}) {
  const car=new MacroDriftEngine();
  car.reset({x:0,z:0,yaw:0});
  car.vx=0;
  car.vz=reverse?-speed:speed;
  car.speed=speed;
  return car;
}

test('hard straight-line braking decelerates monotonically without changing travel direction',()=>{
  const car=seedCar();
  let previous=car.snapshot().speed;
  for(let i=0;i<180;i++){
    const state=car.step(1/60,{brake:1,throttle:0,steer:0});
    assert.ok(state.speed<=previous+1e-9,'braking must not increase straight-line speed');
    assert.ok(state.vz>=-1e-9,'forward braking must not push the car into reverse');
    assert.ok(state.suspension.every(w=>Number.isFinite(w.dynamicLoad)&&w.dynamicLoad>0));
    previous=state.speed;
  }
  assert.ok(previous<.05,'a sustained full stop must settle at rest');
});

test('corner braking consumes lateral tyre capacity while preserving finite steering response',()=>{
  const straight=seedCar({speed:16});
  const corner=seedCar({speed:16});
  let straightState,cornerState;
  for(let i=0;i<12;i++){
    straightState=straight.step(1/60,{brake:1,steer:0});
    cornerState=corner.step(1/60,{brake:1,steer:.72});
  }
  assert.ok(cornerState.brakeWheelForce<straightState.brakeWheelForce,
    'cornering demand must reserve tyre friction instead of allowing full straight-line braking');
  assert.notEqual(cornerState.yaw,straightState.yaw,'steering must remain active while braking');
  for(const state of [straightState,cornerState]){
    assert.ok(Number.isFinite(state.yaw)&&Number.isFinite(state.speed));
    assert.ok(state.suspension.every(w=>Number.isFinite(w.brakeForce)&&w.brakeForce>=0));
  }
});

test('reverse braking reduces backward speed to rest without snapping into forward motion',()=>{
  const car=seedCar({speed:4.5,reverse:true});
  let previous=car.snapshot().speed;
  for(let i=0;i<180;i++){
    const state=car.step(1/60,{reverse:true,brake:1,throttle:0,steer:0});
    assert.ok(state.speed<=previous+1e-9,'reverse braking must monotonically reduce speed: '+JSON.stringify({i,previous,speed:state.speed,vx:state.vx,vz:state.vz,yaw:state.yaw,yawRate:state.yawRate,yawMoment:state.yawMoment,wheelLongitudinalForces:state.wheelLongitudinalForces,wheelLateralForces:state.wheelLateralForces}));
    assert.ok(state.vz<=1e-9,'braking in reverse must not create forward velocity');
    previous=state.speed;
  }
  assert.ok(previous<.05,'reverse braking must settle at rest');
});

test('hard corner braking remains deterministic at 30, 60 and 120 FPS',()=>{
  const run=fps=>{
    const car=seedCar({speed:17});
    let state;
    for(let i=0;i<fps*2;i++)state=car.step(1/fps,{brake:.72,steer:.38,surface:'asphalt'});
    return state;
  };
  const at30=run(30),at60=run(60),at120=run(120);
  for(const key of ['x','z','vx','vz','yaw','speed','brakeWheelForce']){
    assert.ok(Math.abs(at30[key]-at60[key])<1e-8,key+' differs between 30 and 60 FPS');
    assert.ok(Math.abs(at60[key]-at120[key])<1e-8,key+' differs between 60 and 120 FPS');
  }
});
