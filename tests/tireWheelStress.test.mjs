import test from 'node:test';
import assert from 'node:assert/strict';
import {samplePerWheelTireStress} from '../src/tireWheelStress.js';

test('equal force and equal corner loads produce symmetric wheel stress',()=>{
 const stress=samplePerWheelTireStress({driveForces:[900,0,900,0],brakeForces:[0,0,0,0],loads:[.25,.25,.25,.25],surfaceMu:[1,1,1,1],mass:1200});
 assert.equal(stress.length,4);
 assert.equal(stress[0].wheelSlipRatio,stress[2].wheelSlipRatio);
 assert.equal(stress[1].wheelSlipRatio,stress[3].wheelSlipRatio);
 assert.equal(stress[1].wheelSlipRatio,0);
});

test('wheel-specific force utilisation differentiates driven corners',()=>{
 const stress=samplePerWheelTireStress({driveForces:[0,0,4200,0],loads:[.25,.25,.25,.25],surfaceMu:[1,1,1,1],mass:1200});
 assert.equal(stress[0].wheelSlipRatio,0);
 assert.ok(stress[2].wheelSlipRatio>stress[0].wheelSlipRatio);
 assert.ok(stress[2].longitudinalUtilisation>1);
});

test('low-grip and lightly loaded corners reach stress threshold sooner',()=>{
 const common={driveForces:[900,900,900,900],loads:[.25,.25,.25,.25],mass:1200};
 const stress=samplePerWheelTireStress({...common,surfaceMu:[1,.4,1,1],loads:[.25,.25,.25,.25]});
 assert.ok(stress[1].wheelSlipRatio>stress[0].wheelSlipRatio);
 const light=samplePerWheelTireStress({...common,loads:[.25,.1,.25,.25]});
 assert.ok(light[1].wheelSlipRatio>light[0].wheelSlipRatio);
});

test('local braking stress is distributed by actual per-wheel brake force',()=>{
 const stress=samplePerWheelTireStress({brakeForces:[0,3500,0,0],loads:[.25,.25,.25,.25],surfaceMu:[1,1,1,1],mass:1200,brake:.8});
 assert.equal(stress[0].brake,.096);
 assert.ok(stress[1].brake>.096);
 assert.ok(stress[1].wheelSlipRatio>stress[0].wheelSlipRatio);
});

test('malformed arrays and extreme values remain finite and bounded',()=>{
 const stress=samplePerWheelTireStress({driveForces:[NaN,Infinity,-Infinity,1e20],brakeForces:null,loads:[NaN,-2,Infinity,.25],surfaceMu:[NaN,0,Infinity,1],mass:NaN,gravity:NaN,wheelSlipRatio:NaN,slipAngle:Infinity,brake:NaN});
 assert.equal(stress.length,4);
 for(const wheel of stress)for(const value of Object.values(wheel))assert.ok(Number.isFinite(value));
 assert.ok(stress.every(wheel=>wheel.wheelSlipRatio>=0&&wheel.wheelSlipRatio<=3));
 assert.ok(stress.every(wheel=>wheel.brake>=0&&wheel.brake<=1));
});

import {MacroDriftEngine} from '../src/engine.js';

test('engine exposes four finite per-wheel stress records after physics integration',()=>{
 const engine=new MacroDriftEngine();
 for(let i=0;i<180;i++)engine.step(1/60,{throttle:1,brake:0,steer:.4});
 const snapshot=engine.snapshot();
 assert.equal(snapshot.tireWheelStress.length,4);
 assert.equal(engine.tireStress.length,4);
 for(const wheel of snapshot.tireWheelStress){
  assert.ok(Number.isFinite(wheel.wheelSlipRatio));
  assert.ok(Number.isFinite(wheel.slipAngle));
  assert.ok(Number.isFinite(wheel.brake));
  assert.ok(Number.isFinite(wheel.longitudinalUtilisation));
  assert.ok(wheel.wheelSlipRatio>=0&&wheel.wheelSlipRatio<=3);
 }
});

test('measured four-corner slip angles override aggregate tyre stress angle',()=>{
 const stress=samplePerWheelTireStress({
  loads:[.25,.25,.25,.25],surfaceMu:[1,1,1,1],mass:1200,
  slipAngle:.3,wheelSlipAngles:[-.12,.24,-.36,.48]
 });
 assert.deepEqual(stress.map(wheel=>wheel.slipAngle),[-.12,.24,-.36,.48]);
});
