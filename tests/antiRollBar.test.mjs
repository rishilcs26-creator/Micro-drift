import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleAntiRollBar} from '../src/antiRollBar.js';

test('anti-roll bar applies equal and opposite correction to axle travel difference',()=>{
 const result=sampleAntiRollBar(.12,.04,8);
 assert.ok(result.leftAcceleration<0);
 assert.ok(result.rightAcceleration>0);
 assert.ok(Math.abs(result.leftAcceleration+result.rightAcceleration)<1e-12);
});
test('equal wheel travel produces no anti-roll correction',()=>{
 const result=sampleAntiRollBar(.08,.08,12);
 assert.equal(result.leftAcceleration,0);
 assert.equal(result.rightAcceleration,0);
});
test('anti-roll response is bounded and safely handles invalid values',()=>{
 const result=sampleAntiRollBar(NaN,Infinity,1000);
 assert.ok(Number.isFinite(result.leftAcceleration));
 assert.ok(Number.isFinite(result.rightAcceleration));
 assert.ok(Math.abs(result.leftAcceleration)<=8);
 assert.ok(Math.abs(result.rightAcceleration)<=8);
});
test('anti-roll strength can be disabled',()=>{
 const result=sampleAntiRollBar(.14,.02,0);
 assert.equal(result.leftAcceleration,0);
 assert.equal(result.rightAcceleration,0);
});
