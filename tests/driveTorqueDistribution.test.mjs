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
