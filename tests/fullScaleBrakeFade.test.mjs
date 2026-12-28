import test from 'node:test';
import assert from 'node:assert/strict';
import { applyBrakeThermalFade } from '../src/fullScaleBrakeFade.js';

test('cold brake effectiveness leaves all requested corner torques unchanged',()=>{
 const requested=[100,200,300,400];
 const result=applyBrakeThermalFade(requested,[1,1,1,1]);
 assert.deepEqual(result.appliedBrakeTorquesNm,requested);
 assert.equal(result.totalAppliedBrakeTorqueNm,1000);
});

test('fade is applied independently to each corner exactly once',()=>{
 const result=applyBrakeThermalFade([1000,1000,1000,1000],[1,.9,.8,.7]);
 assert.deepEqual(result.appliedBrakeTorquesNm,[1000,900,800,700]);
 assert.equal(result.totalAppliedBrakeTorqueNm,3400);
});

test('effectiveness is clamped to physical range',()=>{
 const result=applyBrakeThermalFade([100,100,100,100],[2,1.5,-1,0]);
 assert.deepEqual(result.effectiveness,[1,1,0,0]);
 assert.deepEqual(result.appliedBrakeTorquesNm,[100,100,0,0]);
});

test('input arrays are not mutated',()=>{
 const requested=[100,200,300,400],factors=[1,.9,.8,.7];
 applyBrakeThermalFade(requested,factors);
 assert.deepEqual(requested,[100,200,300,400]);
 assert.deepEqual(factors,[1,.9,.8,.7]);
});

test('missing or malformed corner arrays fail clearly',()=>{
 assert.throws(()=>applyBrakeThermalFade([1,2,3],[1,1,1,1]),TypeError);
 assert.throws(()=>applyBrakeThermalFade([1,2,3,4],[1,1,1]),TypeError);
});

test('negative and non-finite requested brake torques are rejected',()=>{
 assert.throws(()=>applyBrakeThermalFade([1,2,-1,4],[1,1,1,1]),RangeError);
 assert.throws(()=>applyBrakeThermalFade([1,2,NaN,4],[1,1,1,1]),RangeError);
});

test('non-finite effectiveness values are rejected',()=>{
 assert.throws(()=>applyBrakeThermalFade([1,2,3,4],[1,1,Infinity,1]),TypeError);
});

test('full fade removes brake torque without changing the request',()=>{
 const requested=[1200,1200,900,900];
 const result=applyBrakeThermalFade(requested,[0,0,0,0]);
 assert.deepEqual(result.appliedBrakeTorquesNm,[0,0,0,0]);
 assert.equal(result.totalRequestedBrakeTorqueNm,4200);
 assert.equal(result.totalAppliedBrakeTorqueNm,0);
});
