import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateWheelSlipRatio,stepWheelRotation} from '../src/fullScaleWheelDynamics.js';

const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`expected ${a} ≈ ${b}`);

test('drive torque advances wheel angular velocity using rotational inertia',()=>{
 const result=stepWheelRotation({driveTorqueNm:120,wheelRadiusM:.3,wheelInertiaKgM2:1.5,dtSeconds:.01});
 near(result.angularAccelerationRadS2,80);
 near(result.angularVelocityRadS,.8);
 near(result.netTorqueNm,120);
});

test('tyre contact reaction torque balances steady rolling drive torque',()=>{
 const result=stepWheelRotation({angularVelocityRadS:30,driveTorqueNm:90,tyreLongitudinalForceN:300,wheelRadiusM:.3,dtSeconds:1/120});
 near(result.netTorqueNm,0);
 near(result.angularVelocityRadS,30);
});

test('braking torque reduces forward wheel speed without reversing it in one step',()=>{
 const result=stepWheelRotation({angularVelocityRadS:10,brakeTorqueNm:500,wheelRadiusM:.3,wheelInertiaKgM2:1,dtSeconds:.05});
 assert.equal(result.angularVelocityRadS,0);
 assert.ok(result.appliedBrakeTorqueNm>0);
});

test('brake torque is limited by the torque available at standstill',()=>{
 const result=stepWheelRotation({angularVelocityRadS:0,driveTorqueNm:80,brakeTorqueNm:200,wheelRadiusM:.3,dtSeconds:.02});
 near(result.appliedBrakeTorqueNm,80);
 near(result.angularVelocityRadS,0);
});

test('reverse drive torque produces negative angular velocity',()=>{
 const result=stepWheelRotation({driveTorqueNm:-60,wheelRadiusM:.3,wheelInertiaKgM2:2,dtSeconds:.02});
 assert.ok(result.angularVelocityRadS<0);
});

test('measured slip is zero at pure rolling speed',()=>{
 near(calculateWheelSlipRatio(50,15,.3),0);
});

test('measured slip distinguishes driven wheelspin and locked-wheel braking',()=>{
 assert.ok(calculateWheelSlipRatio(70,15,.3)>0);
 assert.ok(calculateWheelSlipRatio(0,15,.3)<0);
});

test('slip remains numerically bounded near standstill through a minimum reference speed',()=>{
 const slip=calculateWheelSlipRatio(100,0,.3);
 assert.ok(Number.isFinite(slip));
 near(slip,15);
});

test('invalid wheel geometry and timestep are rejected',()=>{
 assert.throws(()=>stepWheelRotation({wheelRadiusM:0}),TypeError);
 assert.throws(()=>stepWheelRotation({wheelInertiaKgM2:0}),TypeError);
 assert.throws(()=>stepWheelRotation({dtSeconds:0}),RangeError);
 assert.throws(()=>stepWheelRotation({dtSeconds:.1}),RangeError);
 assert.throws(()=>calculateWheelSlipRatio(1,1,0),TypeError);
});
