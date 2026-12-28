import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateSuspensionForce,calculateAntiRollBarForces,evaluateFourWheelSuspension} from '../src/fullScaleSuspension.js';
const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`expected ${a} ≈ ${b}`);

test('spring force grows linearly with compression',()=>{
 const a=calculateSuspensionForce({compressionM:.05,springRateNm:30000});
 const b=calculateSuspensionForce({compressionM:.1,springRateNm:30000});
 near(a.springForceN,1500);near(b.springForceN,3000);
});

test('bump damping opposes compression velocity',()=>{
 const result=calculateSuspensionForce({compressionM:.05,compressionVelocityMps:1,springRateNm:30000,damperBumpNsM:4000});
 near(result.dampingForceN,4000);near(result.totalForceN,5500);
});

test('rebound damping uses its separately calibrated coefficient',()=>{
 const result=calculateSuspensionForce({compressionM:.05,compressionVelocityMps:-1,springRateNm:30000,damperReboundNsM:5000});
 near(result.dampingForceN,-5000);near(result.totalForceN,0);
});

test('bump stop engages progressively beyond maximum compression travel',()=>{
 const result=calculateSuspensionForce({compressionM:.2,maxCompressionM:.15,springRateNm:30000,bumpStopRateNm:200000});
 near(result.compressionM,.15);near(result.bumpStopForceN,500);
 assert.ok(result.totalForceN>result.springForceN);
});

test('droop travel is bounded and produces a limit force beyond travel',()=>{
 const result=calculateSuspensionForce({compressionM:-.2,maxDroopM:.1,springRateNm:30000});
 near(result.compressionM,-.1);near(result.droopLimitForceN,3000);
});

test('anti-roll bar transfers force equally and oppositely',()=>{
 const result=calculateAntiRollBarForces({leftCompressionM:.1,rightCompressionM:.02,stiffnessNm:50000});
 near(result.transferForceN,4000);
 near(result.leftForceN+result.rightForceN,0);
});

test('anti-roll force is capped',()=>{
 const result=calculateAntiRollBarForces({leftCompressionM:1,rightCompressionM:-1,stiffnessNm:100000,maxForceN:5000});
 near(Math.abs(result.transferForceN),5000);
});

test('four-wheel suspension returns stable FL FR RL RR forces',()=>{
 const result=evaluateFourWheelSuspension({
  compressionsM:[.05,.05,.04,.04],compressionVelocitiesMps:[0,0,0,0],
  front:{springRateNm:30000,antiRollBar:{stiffnessNm:40000}},
  rear:{springRateNm:25000,antiRollBar:{stiffnessNm:30000}}
 });
 assert.equal(result.corners.length,4);assert.equal(result.wheelForcesN.length,4);
 near(result.wheelForcesN[0],result.wheelForcesN[1]);
 near(result.wheelForcesN[2],result.wheelForcesN[3]);
});

test('invalid corner count and non-positive spring setup are rejected',()=>{
 assert.throws(()=>calculateSuspensionForce({springRateNm:0}),TypeError);
 assert.throws(()=>evaluateFourWheelSuspension({compressionsM:[0,0,0]}),TypeError);
});
