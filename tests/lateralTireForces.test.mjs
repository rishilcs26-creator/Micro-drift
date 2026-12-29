import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateProgressiveLateralForce} from '../src/lateralTireForces.js';

test('lateral force responds linearly around small slip velocities',()=>{
 const a=calculateProgressiveLateralForce(.05);
 const b=calculateProgressiveLateralForce(.1);
 assert.ok(b.force<a.force);
 assert.ok(Math.abs(b.force/a.force-2)<.08);
});
test('force progressively saturates without exceeding friction capacity',()=>{
 const low=calculateProgressiveLateralForce(.5);
 const high=calculateProgressiveLateralForce(8);
 assert.ok(Math.abs(high.force)>Math.abs(low.force));
 assert.ok(Math.abs(high.force)<=high.gripLimit);
 assert.ok(high.utilization>low.utilization);
 assert.ok(high.utilization<=1);
});
test('reversing lateral velocity reverses force direction',()=>{
 const left=calculateProgressiveLateralForce(.8);
 const right=calculateProgressiveLateralForce(-.8);
 assert.ok(left.force<0);
 assert.ok(right.force>0);
 assert.ok(Math.abs(left.force+right.force)<1e-10);
});
test('zero grip and invalid inputs remain finite and safe',()=>{
 const zero=calculateProgressiveLateralForce(4,{effectiveMu:0});
 const invalid=calculateProgressiveLateralForce(Infinity,{mass:NaN,corneringStiffness:NaN,effectiveMu:NaN});
 assert.equal(zero.force,0);
 for(const result of [zero,invalid])for(const value of Object.values(result))assert.ok(Number.isFinite(value));
});
