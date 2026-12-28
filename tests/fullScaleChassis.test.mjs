import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateFullScaleWheelLoads} from '../src/fullScaleChassis.js';
const base={massKg:1420,wheelbaseM:2.62,trackWidthM:1.6,cgHeightM:.51,frontWeightFraction:.54};
const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`expected ${a} ≈ ${b}`);

test('static wheel loads reproduce axle weight distribution and sum to vehicle weight',()=>{
 const result=calculateFullScaleWheelLoads(base);
 near(result.totalLoadN,base.massKg*9.81);
 near(result.frontWeightFraction,.54);
 near(result.loadsN[0],result.loadsN[1]);
 near(result.loadsN[2],result.loadsN[3]);
 near(result.loadsN[0]+result.loadsN[2],result.loadsN[1]+result.loadsN[3]);
});

test('forward acceleration transfers load rearward and braking transfers it forward',()=>{
 const staticLoad=calculateFullScaleWheelLoads(base);
 const accelerating=calculateFullScaleWheelLoads({...base,longitudinalAccelerationMps2:5});
 const braking=calculateFullScaleWheelLoads({...base,longitudinalAccelerationMps2:-8});
 assert.ok(accelerating.frontAxleLoadN<staticLoad.frontAxleLoadN);
 assert.ok(accelerating.rearAxleLoadN>staticLoad.rearAxleLoadN);
 assert.ok(braking.frontAxleLoadN>staticLoad.frontAxleLoadN);
 assert.ok(braking.rearAxleLoadN<staticLoad.rearAxleLoadN);
 near(accelerating.totalLoadN,staticLoad.totalLoadN);
 near(braking.totalLoadN,staticLoad.totalLoadN);
});

test('positive lateral acceleration transfers load from left tyres to right tyres',()=>{
 const left=calculateFullScaleWheelLoads(base);
 const right=calculateFullScaleWheelLoads({...base,lateralAccelerationMps2:7});
 const opposite=calculateFullScaleWheelLoads({...base,lateralAccelerationMps2:-7});
 assert.ok(right.rightLoadN>right.leftLoadN);
 assert.ok(opposite.leftLoadN>opposite.rightLoadN);
 near(right.totalLoadN,left.totalLoadN);
});

test('combined acceleration keeps every contact load positive and conserves total normal load',()=>{
 for(const ax of [-12,-5,0,5,12])for(const ay of [-10,-5,0,5,10]){
  const result=calculateFullScaleWheelLoads({...base,longitudinalAccelerationMps2:ax,lateralAccelerationMps2:ay});
  assert.equal(result.loadsN.length,4);
  for(const load of result.loadsN)assert.ok(Number.isFinite(load)&&load>0);
  near(result.totalLoadN,base.massKg*9.81,1e-6);
  near(result.normalized.reduce((a,b)=>a+b,0),1);
 }
});

test('invalid and extreme inputs recover to finite positive contact loads',()=>{
 for(const result of [
  calculateFullScaleWheelLoads({massKg:NaN,wheelbaseM:0,trackWidthM:-1,cgHeightM:Infinity}),
  calculateFullScaleWheelLoads({...base,longitudinalAccelerationMps2:1e9,lateralAccelerationMps2:-1e9}),
  calculateFullScaleWheelLoads({...base,frontWeightFraction:NaN})
 ]){
  for(const value of [...result.loadsN,result.totalLoadN,result.frontWeightFraction])assert.ok(Number.isFinite(value));
  assert.ok(result.loadsN.every(v=>v>0));
 }
});

test('load calculation is deterministic and independent of render frame rate',()=>{
 const a=calculateFullScaleWheelLoads({...base,longitudinalAccelerationMps2:3,lateralAccelerationMps2:4});
 const b=calculateFullScaleWheelLoads({...base,longitudinalAccelerationMps2:3,lateralAccelerationMps2:4});
 assert.deepEqual(a,b);
});
