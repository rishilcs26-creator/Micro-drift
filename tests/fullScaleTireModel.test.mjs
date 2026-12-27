import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateFullScaleTireForces} from '../src/fullScaleTireModel.js';
const norm=f=>Math.hypot(f.longitudinalForceN,f.lateralForceN);

test('small slips produce progressive longitudinal and lateral tyre forces',()=>{
 const straight=calculateFullScaleTireForces({normalLoadN:3500,frictionCoefficient:1,slipRatio:.02});
 const corner=calculateFullScaleTireForces({normalLoadN:3500,frictionCoefficient:1,slipAngleRad:.02});
 assert.ok(straight.longitudinalForceN>0);
 assert.ok(corner.lateralForceN<0);
 assert.ok(norm(straight)<3500&&norm(corner)<3500);
});

test('combined longitudinal and lateral demand is clipped to the friction ellipse',()=>{
 const force=calculateFullScaleTireForces({normalLoadN:4000,frictionCoefficient:1.1,slipRatio:.4,slipAngleRad:.35});
 assert.ok(norm(force)<=4400+1e-8);
 assert.equal(force.utilization,1);
 assert.ok(force.scale<1);
});

test('increasing normal load increases available tyre force without violating grip limit',()=>{
 const light=calculateFullScaleTireForces({normalLoadN:1500,frictionCoefficient:1.05,slipRatio:.5,slipAngleRad:.1});
 const heavy=calculateFullScaleTireForces({normalLoadN:3500,frictionCoefficient:1.05,slipRatio:.5,slipAngleRad:.1});
 assert.ok(norm(heavy)>norm(light));
 assert.ok(norm(light)<=1575+1e-8);
 assert.ok(norm(heavy)<=3675+1e-8);
});

test('zero contact load or zero friction produces no tyre force',()=>{
 for(const input of [{normalLoadN:0,frictionCoefficient:1,slipRatio:1},{normalLoadN:3000,frictionCoefficient:0,slipAngleRad:.5}]){
  const result=calculateFullScaleTireForces(input);
  assert.equal(result.longitudinalForceN,0);
  assert.equal(result.lateralForceN,0);
 }
});

test('invalid values are sanitized and outputs remain finite',()=>{
 const result=calculateFullScaleTireForces({normalLoadN:Infinity,frictionCoefficient:NaN,slipRatio:NaN,slipAngleRad:Infinity,longitudinalStiffnessN:-1,corneringStiffnessNPerRad:NaN});
 for(const value of Object.values(result))assert.ok(Number.isFinite(value));
});

test('tyre force direction is consistent when slip direction reverses',()=>{
 const forward=calculateFullScaleTireForces({normalLoadN:3000,slipRatio:.03,slipAngleRad:.03});
 const reverse=calculateFullScaleTireForces({normalLoadN:3000,slipRatio:-.03,slipAngleRad:-.03});
 assert.ok(forward.longitudinalForceN>0&&reverse.longitudinalForceN<0);
 assert.ok(forward.lateralForceN<0&&reverse.lateralForceN>0);
});
