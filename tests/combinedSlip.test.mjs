import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateCombinedSlipCapacity} from '../src/combinedSlip.js';

test('zero longitudinal demand preserves the full lateral friction budget',()=>{
 const r=calculateCombinedSlipCapacity();
 assert.ok(Math.abs(r.lateralCapacity-r.baseCapacity)<1e-9);
 assert.equal(r.longitudinalUtilization,0);
});
test('drive or brake demand progressively consumes lateral grip',()=>{
 const free=calculateCombinedSlipCapacity();
 const loaded=calculateCombinedSlipCapacity({longitudinalForces:[120,0,120,0]});
 assert.ok(loaded.lateralCapacity<free.lateralCapacity);
 assert.ok(loaded.longitudinalUtilization>0);
});
test('a tyre at its longitudinal limit has no remaining lateral capacity',()=>{
 const loads=[.25,.25,.25,.25],mass=1.15,mu=1;
 const cap=mu*mass*9.81*.25;
 const r=calculateCombinedSlipCapacity({loads,longitudinalForces:[cap,0,0,0],mass,frictionCoefficient:mu});
 assert.equal(r.wheelLateralCapacities[0],0);
 assert.ok(r.lateralCapacity<r.baseCapacity);
});
test('wheel load distribution, mass and grip scale the friction budget',()=>{
 const a=calculateCombinedSlipCapacity();
 const b=calculateCombinedSlipCapacity({mass:2.3,frictionCoefficient:2});
 assert.ok(Math.abs(b.baseCapacity/a.baseCapacity-4)<1e-9);
 const c=calculateCombinedSlipCapacity({loads:[.7,.1,.1,.1]});
 assert.ok(c.wheelLateralCapacities[0]>c.wheelLateralCapacities[1]);
});
test('invalid values remain finite and safe',()=>{
 const r=calculateCombinedSlipCapacity({loads:[NaN,Infinity,-1,0],longitudinalForces:[NaN,Infinity,0,0],mass:NaN,frictionCoefficient:NaN});
 for(const value of [r.lateralCapacity,r.baseCapacity,r.longitudinalUtilization,...r.wheelLateralCapacities])assert.ok(Number.isFinite(value));
});

test('per-corner friction coefficients preserve front grip while reducing the rear axle',()=>{
 const result=calculateCombinedSlipCapacity({
  loads:[.25,.25,.25,.25],frictionCoefficient:1,
  wheelFrictionCoefficients:[.25,1,.25,1]
 });
 assert.ok(Math.abs(result.wheelLateralCapacities[0]/result.wheelLateralCapacities[1]-.25)<1e-10);
 assert.ok(Math.abs(result.wheelLateralCapacities[2]/result.wheelLateralCapacities[3]-.25)<1e-10);
 assert.ok(result.wheelLateralCapacities[1]>result.wheelLateralCapacities[0]);
});
