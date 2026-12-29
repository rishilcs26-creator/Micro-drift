import test from 'node:test';
import assert from 'node:assert/strict';
import {transmissionShiftTorqueFactor} from '../src/transmissionShiftTorque.js';

test('shift torque transfer starts and finishes smoothly at full torque',()=>{
 assert.equal(transmissionShiftTorqueFactor(0,.18),1);
 assert.ok(transmissionShiftTorqueFactor(.18,.18)>.99);
});
test('torque interruption deepens toward the middle of a shift then recovers',()=>{
 const start=transmissionShiftTorqueFactor(.18,.18);
 const middle=transmissionShiftTorqueFactor(.09,.18);
 const finish=transmissionShiftTorqueFactor(.01,.18);
 assert.ok(start>middle);
 assert.ok(finish>middle);
 assert.ok(middle>=.58&&middle<.7);
});
test('shift torque floor and shape remain safely configurable',()=>{
 const mild=transmissionShiftTorqueFactor(.09,.18,{minimumTorque:.8});
 const strong=transmissionShiftTorqueFactor(.09,.18,{minimumTorque:.4,shape:2});
 assert.ok(mild>strong);
 assert.ok(strong>=.4&&mild<=1);
});
test('invalid shift telemetry returns finite full torque',()=>{
 assert.equal(transmissionShiftTorqueFactor(NaN,NaN,{minimumTorque:NaN,shape:Infinity}),1);
});
