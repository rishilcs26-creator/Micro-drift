import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateTireLoadSensitivity} from '../src/tireLoadSensitivity.js';
import {calculateCombinedSlipCapacity} from '../src/combinedSlip.js';
import {MacroDriftEngine} from '../src/engine.js';

test('linear load response is preserved when exponent equals one',()=>{
 for(const load of [.1,.25,.4,.7]){
  const result=calculateTireLoadSensitivity(load, .25,1);
  assert.equal(result.factor,1);
 }
});

test('loaded tyres lose coefficient while lightly loaded tyres gain coefficient',()=>{
 const light=calculateTireLoadSensitivity(.1,.25,.9);
 const nominal=calculateTireLoadSensitivity(.25,.25,.9);
 const heavy=calculateTireLoadSensitivity(.4,.25,.9);
 assert.ok(light.factor>1);
 assert.equal(nominal.factor,1);
 assert.ok(heavy.factor<1);
});

test('load-sensitive friction reduces total axle grip under load transfer',()=>{
 const even=calculateCombinedSlipCapacity({loads:[.25,.25,.25,.25],loadSensitivityExponent:.9});
 const transferred=calculateCombinedSlipCapacity({loads:[.4,.1,.4,.1],loadSensitivityExponent:.9});
 const linear=calculateCombinedSlipCapacity({loads:[.4,.1,.4,.1],loadSensitivityExponent:1});
 assert.ok(transferred.baseCapacity<linear.baseCapacity);
 assert.ok(transferred.baseCapacity<even.baseCapacity);
 assert.ok(transferred.wheelLoadSensitivityFactors[0]<1);
 assert.ok(transferred.wheelLoadSensitivityFactors[1]>1);
});

test('per-wheel base grip modifiers combine with load sensitivity',()=>{
 const result=calculateCombinedSlipCapacity({
  loads:[.4,.1,.4,.1],wheelFrictionCoefficients:[.25,1,.25,1],
  loadSensitivityExponent:.9
 });
 assert.ok(result.wheelEffectiveFrictionCoefficients[0]<.25);
 assert.ok(result.wheelEffectiveFrictionCoefficients[1]>1);
 assert.ok(result.wheelLateralCapacities[0]<result.wheelLateralCapacities[1]);
});

test('zero normal load produces no friction capacity and invalid values remain finite',()=>{
 const zero=calculateTireLoadSensitivity(0,.25,.9);
 assert.equal(zero.factor,0);
 const invalid=calculateTireLoadSensitivity(NaN,NaN,Infinity);
 assert.ok(Number.isFinite(invalid.factor));
 const capacity=calculateCombinedSlipCapacity({loads:[0,0,0,0],loadSensitivityExponent:NaN});
 assert.equal(capacity.baseCapacity,0);
 assert.ok(Number.isFinite(capacity.lateralCapacity));
});

test('engine snapshot exposes four live per-wheel load sensitivity factors',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});
 for(let i=0;i<180;i++)engine.step(1/60,{throttle:.7,steer:.3,brake:0});
 const snapshot=engine.snapshot();
 assert.equal(snapshot.wheelLoadSensitivityFactors.length,4);
 assert.ok(snapshot.wheelLoadSensitivityFactors.every(value=>Number.isFinite(value)&&value>=.5&&value<=1.5));
 assert.ok(snapshot.wheelLoadSensitivityFactors.some(value=>Math.abs(value-1)>1e-5));
});
