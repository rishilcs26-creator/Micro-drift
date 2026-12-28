import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateVehicleAerodynamics } from '../src/fullScaleAerodynamics.js';

test('aerodynamic loads are zero at rest in still air',()=>{
 const result=evaluateVehicleAerodynamics();
 assert.equal(result.dragForceN,0);
 assert.equal(result.totalDownforceN,0);
 assert.equal(result.sideForceN,0);
});

test('drag and downforce scale with dynamic pressure',()=>{
 const slow=evaluateVehicleAerodynamics({speedMps:20});
 const fast=evaluateVehicleAerodynamics({speedMps:40});
 assert.ok(Math.abs(fast.dragForceN/slow.dragForceN-4)<1e-12);
 assert.ok(Math.abs(fast.totalDownforceN/slow.totalDownforceN-4)<1e-12);
 assert.ok(fast.dragForceN<0);
});

test('headwind increases drag while tailwind can reverse its sign',()=>{
 const head=evaluateVehicleAerodynamics({speedMps:30,headwindMps:10});
 const tail=evaluateVehicleAerodynamics({speedMps:30,headwindMps:-40});
 assert.ok(head.dragForceN<0);
 assert.ok(tail.dragForceN>0);
});

test('front and rear downforce sum to total and respect aero balance',()=>{
 const result=evaluateVehicleAerodynamics({speedMps:50,frontDownforceFraction:.35});
 assert.ok(Math.abs(result.frontDownforceN+result.rearDownforceN-result.totalDownforceN)<1e-9);
 assert.ok(Math.abs(result.frontDownforceN/result.totalDownforceN-.35)<1e-12);
});

test('ground effect increases downforce at reduced ride height and remains bounded',()=>{
 const baseline=evaluateVehicleAerodynamics({speedMps:40,groundEffectStrength:1,rideHeightM:.12});
 const low=evaluateVehicleAerodynamics({speedMps:40,groundEffectStrength:1,rideHeightM:0});
 assert.equal(baseline.groundEffectMultiplier,1);
 assert.equal(low.groundEffectMultiplier,1.6);
 assert.ok(low.totalDownforceN>baseline.totalDownforceN);
});

test('crosswind creates side force and yaw moment without changing drag sign',()=>{
 const result=evaluateVehicleAerodynamics({speedMps:35,crosswindMps:12,sideAreaM2:2,sideForceCoefficient:.8,centreOfPressureFromCgM:-.4});
 assert.ok(result.sideForceN>0);
 assert.ok(result.yawMomentNm<0);
 assert.ok(result.dragForceN<0);
});

test('invalid negative areas and out-of-range balance cannot create negative downforce',()=>{
 const result=evaluateVehicleAerodynamics({speedMps:30,dragAreaM2:-2,downforceAreaM2:-4,frontDownforceFraction:3});
 assert.equal(result.dragForceN,0);
 assert.equal(result.totalDownforceN,0);
 assert.equal(result.frontDownforceN,0);
 assert.equal(result.rearDownforceN,0);
});

test('outputs remain finite for malformed optional inputs',()=>{
 const result=evaluateVehicleAerodynamics({speedMps:NaN,crosswindMps:Infinity,sideForceCoefficient:NaN,centreOfPressureFromCgM:NaN});
 for(const value of Object.values(result)) assert.ok(Number.isFinite(value));
});
