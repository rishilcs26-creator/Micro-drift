import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAckermannSteering } from '../src/fullScaleSteeringGeometry.js';

test('straight steering returns zero curvature and parallel wheel angles',()=>{
 const result=calculateAckermannSteering({steerAngleRad:0,frontLeftToeRad:.01,frontRightToeRad:-.01});
 assert.equal(result.curvaturePerM,0);
 assert.equal(result.frontLeftSteerRad,.01);
 assert.equal(result.frontRightSteerRad,-.01);
 assert.equal(result.turnRadiusM,Infinity);
});

test('positive left turn gives the left wheel the larger steering angle',()=>{
 const result=calculateAckermannSteering({steerAngleRad:.3,wheelbaseM:2.7,trackWidthM:1.6});
 assert.ok(result.frontLeftSteerRad>result.frontRightSteerRad);
 assert.ok(result.frontLeftSteerRad>0&&result.frontRightSteerRad>0);
 assert.ok(result.curvaturePerM>0);
});

test('negative right turn mirrors left-turn geometry',()=>{
 const left=calculateAckermannSteering({steerAngleRad:.3});
 const right=calculateAckermannSteering({steerAngleRad:-.3});
 assert.ok(Math.abs(left.frontLeftSteerRad+right.frontRightSteerRad)<1e-12);
 assert.ok(Math.abs(left.frontRightSteerRad+right.frontLeftSteerRad)<1e-12);
 assert.ok(Math.abs(left.curvaturePerM+right.curvaturePerM)<1e-12);
});

test('zero Ackermann percentage produces parallel steering',()=>{
 const result=calculateAckermannSteering({steerAngleRad:.4,ackermannPercent:0});
 assert.ok(Math.abs(result.frontLeftSteerRad-result.frontRightSteerRad)<1e-12);
});

test('full Ackermann gives tighter inner wheel angle than outer wheel',()=>{
 const result=calculateAckermannSteering({steerAngleRad:.4,ackermannPercent:1});
 assert.ok(result.frontLeftSteerRad>result.frontRightSteerRad);
});

test('steer input is bounded by the configured maximum',()=>{
 const capped=calculateAckermannSteering({steerAngleRad:4,maxSteerAngleRad:.5});
 const atLimit=calculateAckermannSteering({steerAngleRad:.5,maxSteerAngleRad:.5});
 assert.equal(capped.frontLeftSteerRad,atLimit.frontLeftSteerRad);
 assert.equal(capped.frontRightSteerRad,atLimit.frontRightSteerRad);
});

test('toe offsets are applied independently after steering geometry',()=>{
 const base=calculateAckermannSteering({steerAngleRad:.25});
 const adjusted=calculateAckermannSteering({steerAngleRad:.25,frontLeftToeRad:.02,frontRightToeRad:-.03});
 assert.ok(Math.abs(adjusted.frontLeftSteerRad-base.frontLeftSteerRad-.02)<1e-12);
 assert.ok(Math.abs(adjusted.frontRightSteerRad-base.frontRightSteerRad+.03)<1e-12);
});

test('malformed dimensions recover to finite geometry',()=>{
 const result=calculateAckermannSteering({steerAngleRad:.2,wheelbaseM:NaN,trackWidthM:-1,ackermannPercent:NaN});
 assert.ok(Number.isFinite(result.frontLeftSteerRad));
 assert.ok(Number.isFinite(result.frontRightSteerRad));
 assert.ok(Number.isFinite(result.curvaturePerM));
});
