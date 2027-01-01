import test from 'node:test';
import assert from 'node:assert/strict';
import {distributeDriveTorque} from '../src/driveTorqueDistribution.js';

const base={requestedForce:18,loads:[.25,.25,.25,.25],surfaceMu:[1,1,1,1],mass:1.15,throttle:.7};

test('rear differential distributes drive force only to the driven rear wheels',()=>{
 const r=distributeDriveTorque(base);
 assert.equal(r.wheelForces[1],0);assert.equal(r.wheelForces[3],0);
 assert.ok(r.wheelForces[0]>0&&r.wheelForces[2]>0);
 assert.ok(Math.abs(r.wheelForces[0]+r.wheelForces[2]-r.totalForce)<1e-9);
});
test('open differential favours the rear tyre with greater contact capacity',()=>{
 const r=distributeDriveTorque({...base,surfaceMu:[.25,1,1,1],differentialStrength:.25});
 assert.ok(r.rearShares[1]>r.rearShares[0]);
 assert.ok(r.wheelForces[0]<=r.wheelCapacities[0]+1e-9);
 assert.ok(r.wheelForces[2]<=r.wheelCapacities[2]+1e-9);
});
test('limited-slip response progressively equalises axle torque without exceeding grip',()=>{
 const open=distributeDriveTorque({...base,requestedForce:5,surfaceMu:[.3,1,1,1],differentialStrength:.2});
 const locked=distributeDriveTorque({...base,requestedForce:5,surfaceMu:[.3,1,1,1],differentialStrength:1});
 assert.ok(Math.abs(locked.rearShares[0]-locked.rearShares[1])<Math.abs(open.rearShares[0]-open.rearShares[1]));
 assert.ok(locked.wheelForces[0]<=locked.wheelCapacities[0]+1e-9);
 assert.ok(locked.wheelForces[2]<=locked.wheelCapacities[2]+1e-9);
});
test('high-grip tyres increase driven-axle capacity without exceeding each tyre limit',()=>{
 const standard=distributeDriveTorque({...base,requestedForce:100,tireGrip:[1,1,1,1]});
 const performance=distributeDriveTorque({...base,requestedForce:100,tireGrip:[1.15,1,1.15,1]});
 assert.ok(performance.totalForce>standard.totalForce);
 assert.ok(performance.wheelForces[0]<=performance.wheelCapacities[0]+1e-9);
 assert.ok(performance.wheelForces[2]<=performance.wheelCapacities[2]+1e-9);
});
test('wheel load, tyre condition and grip alter individual torque capacity',()=>{
 const r=distributeDriveTorque({...base,loads:[.15,.35,.35,.15],surfaceMu:[.6,1,.9,1],tireCondition:[.5,1,1,1]});
 assert.ok(r.wheelCapacities[2]>r.wheelCapacities[0]);
});
test('drift and throttle produce bounded progressive differential lock',()=>{
 const calm=distributeDriveTorque({...base,throttle:.1,slipAngle:0});
 const drift=distributeDriveTorque({...base,throttle:1,slipAngle:.8,drifting:true});
 assert.ok(drift.differentialLock>calm.differentialLock);
 assert.ok(calm.differentialLock>=0&&drift.differentialLock<=.9);
});
test('speed and steering adapt differential target while actuator remains progressive',()=>{
 const slow=distributeDriveTorque({...base,throttle:1,speed:3,steer:0});
 const fast=distributeDriveTorque({...base,throttle:1,speed:30,steer:.8});
 assert.ok(slow.differentialLockTarget>fast.differentialLockTarget);
 assert.ok(fast.differentialLockSpeedFactor<1);
});

test('steering-linked torque vectoring biases the outside rear wheel progressively',()=>{
 const neutral=distributeDriveTorque({...base,steer:0,throttle:1,torqueVectoringStrength:.3});
 const left=distributeDriveTorque({...base,steer:1,throttle:1,torqueVectoringStrength:.3});
 const right=distributeDriveTorque({...base,steer:-1,throttle:1,torqueVectoringStrength:.3});
 assert.ok(left.rearShares[1]>left.rearShares[0]);
 assert.ok(right.rearShares[0]>right.rearShares[1]);
 assert.ok(Math.abs(neutral.torqueVectoringBias)<1e-9);
 assert.ok(left.torqueVectoringBias<=.18&&right.torqueVectoringBias>=-.18);
});

test('torque vectoring never exceeds either rear tyre capacity',()=>{
 const r=distributeDriveTorque({...base,requestedForce:100,steer:1,throttle:1,torqueVectoringStrength:.5,surfaceMu:[.2,1,1,1]});
 assert.ok(r.wheelForces[0]<=r.wheelCapacities[0]+1e-9);
 assert.ok(r.wheelForces[2]<=r.wheelCapacities[2]+1e-9);
});

test('airborne and invalid inputs remain finite and cannot create drive force',()=>{
 const airborne=distributeDriveTorque({...base,airborne:true});
 assert.equal(airborne.totalForce,0);assert.deepEqual(airborne.wheelForces,[0,0,0,0]);
 const invalid=distributeDriveTorque({requestedForce:NaN,loads:[NaN,Infinity,0,-1],surfaceMu:[NaN,Infinity]});
 assert.ok(invalid.wheelForces.every(Number.isFinite));assert.equal(invalid.totalForce,0);
});
test('reverse requests preserve signed per-wheel torque',()=>{
 const r=distributeDriveTorque({...base,requestedForce:-12});
 assert.ok(r.wheelForces[0]<0&&r.wheelForces[2]<0);
});

test('differential lock engages progressively instead of stepping instantly',()=>{
 const first=distributeDriveTorque({...base,throttle:1,previousLock:0,dt:1/120,lockResponseRate:18});
 const later=distributeDriveTorque({...base,throttle:1,previousLock:first.differentialLock,dt:1/30,lockResponseRate:18});
 assert.ok(first.differentialLock>0);
 assert.ok(later.differentialLock>first.differentialLock);
 assert.ok(first.differentialLock<first.differentialLockTarget);
 assert.ok(later.differentialLock<=later.differentialLockTarget);
});
test('differential lock releases smoothly and remains bounded with invalid timing',()=>{
 const released=distributeDriveTorque({...base,throttle:0,previousLock:.8,dt:.01,differentialStrength:.1});
 const invalid=distributeDriveTorque({...base,previousLock:NaN,dt:NaN,lockResponseRate:Infinity});
 assert.ok(released.differentialLock<.8&&released.differentialLock>0);
 assert.ok(Number.isFinite(invalid.differentialLock));
 assert.ok(invalid.differentialLock>=0&&invalid.differentialLock<=.9);
});
test('rear drive capacity falls sublinearly when axle load is unevenly transferred',()=>{
 const even=distributeDriveTorque({...base,requestedForce:100,loadSensitivityExponent:.9});
 const transferred=distributeDriveTorque({...base,requestedForce:100,loads:[.4,.25,.1,.25],loadSensitivityExponent:.9});
 const linear=distributeDriveTorque({...base,requestedForce:100,loads:[.4,.25,.1,.25],loadSensitivityExponent:1});
 assert.ok(transferred.totalForce<linear.totalForce);
 assert.ok(transferred.totalForce<even.totalForce);
 assert.ok(transferred.wheelLoadSensitivityFactors[0]<1);
 assert.ok(transferred.wheelLoadSensitivityFactors[2]>1);
});
