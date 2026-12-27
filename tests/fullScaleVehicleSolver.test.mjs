import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateFullScaleVehicle} from '../src/fullScaleVehicleSolver.js';
import {getFullScaleVehicleSpec} from '../src/fullScaleVehicleSpecs.js';

const car=getFullScaleVehicleSpec('jdm');
const baseState={vxMps:0,vyMps:0,yawRateRadS:0,engineRpm:3500,gear:1,longitudinalAccelerationMps2:0,wheelSlipRatios:[0,0,0,0]};
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<=t,`expected ${a} ≈ ${b}`);

test('solver composes powertrain, differential, wheel loads and tyre forces into one finite result',()=>{
 const result=evaluateFullScaleVehicle(car,baseState,{throttle:.65,steer:0,brake:0});
 assert.equal(result.wheels.length,4);
 assert.equal(result.wheelTorquesNm.length,4);
 for(const value of [result.forceX,result.forceY,result.yawMomentNm,result.accelerationXMps2,result.accelerationYMps2])assert.ok(Number.isFinite(value));
 near(result.totalNormalLoadN,car.massKg*9.81,1e-5);
 assert.ok(result.wheels.every(w=>Number.isFinite(w.bodyForceX)&&Number.isFinite(w.bodyForceY)));
});

test('RWD routes drive torque only to the rear axle',()=>{
 const result=evaluateFullScaleVehicle(car,baseState,{throttle:1});
 near(result.wheelTorquesNm[0],0);
 near(result.wheelTorquesNm[1],0);
 assert.ok(result.wheelTorquesNm[2]>0&&result.wheelTorquesNm[3]>0);
});

test('neutral gear produces no engine drive torque at the wheels',()=>{
 const result=evaluateFullScaleVehicle(car,{...baseState,gear:0},{throttle:1});
 for(const torque of result.wheelTorquesNm)near(torque,0);
});

test('braking opposes forward motion and reduces net longitudinal force',()=>{
 const coast=evaluateFullScaleVehicle(car,{...baseState,vxMps:20,gear:0},{});
 const braking=evaluateFullScaleVehicle(car,{...baseState,vxMps:20,gear:0},{brake:1});
 assert.ok(braking.forceX<coast.forceX);
 assert.ok(braking.wheels.every(w=>w.longitudinalForceN<=1e-8));
});

test('front steering generates lateral force and a yaw moment in the steering direction',()=>{
 const result=evaluateFullScaleVehicle(car,{...baseState,vxMps:18},{steer:.3});
 assert.ok(result.forceY>0);
 assert.ok(result.yawMomentNm>0);
 assert.ok(result.accelerationYMps2>0);
});

test('all four tyre force vectors remain inside their friction limits',()=>{
 const result=evaluateFullScaleVehicle(car,{...baseState,vxMps:16,vyMps:2,yawRateRadS:.12},{throttle:1,brake:.2,steer:.4},{wheelFriction:[.9,.8,.7,.85]});
 for(const wheel of result.wheels){
  assert.ok(Math.hypot(wheel.longitudinalForceN,wheel.lateralForceN)<=wheel.gripLimitN+1e-6);
 }
});

test('AWD and FWD specifications use the same solver interface',()=>{
 for(const drivetrain of ['FWD','AWD']){
  const result=evaluateFullScaleVehicle({...car,drivetrain},baseState,{throttle:.5});
  assert.ok(result.wheelTorquesNm.some(v=>v>0));
  near(result.wheelTorquesNm.reduce((a,b)=>a+b,0),result.gearbox.wheelTorqueNm);
 }
});

test('TBD drivetrain and incomplete full-scale geometry fail loudly instead of silently guessing',()=>{
 assert.throws(()=>evaluateFullScaleVehicle({...car,drivetrain:'TBD'},baseState,{throttle:1}),TypeError);
 assert.throws(()=>evaluateFullScaleVehicle({...car,massKg:0},baseState,{throttle:1}),TypeError);
});

test('invalid runtime state is bounded and outputs stay finite',()=>{
 const result=evaluateFullScaleVehicle(car,{vxMps:NaN,vyMps:Infinity,yawRateRadS:NaN,engineRpm:NaN,gear:1},{throttle:NaN,brake:Infinity,steer:-Infinity});
 for(const value of [result.forceX,result.forceY,result.yawMomentNm,result.accelerationXMps2,result.accelerationYMps2])assert.ok(Number.isFinite(value));
});
