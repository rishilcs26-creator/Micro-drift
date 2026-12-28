import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBrakeEffectiveness, stepBrakeThermalState } from '../src/fullScaleBrakeThermals.js';

test('cold brakes retain full effectiveness',()=>{
 assert.equal(evaluateBrakeEffectiveness(20),1);
 assert.equal(evaluateBrakeEffectiveness(450),1);
});

test('brake effectiveness fades smoothly and never falls below its configured floor',()=>{
 assert.equal(evaluateBrakeEffectiveness(750),.55);
 assert.equal(evaluateBrakeEffectiveness(1200),.55);
 const mid=evaluateBrakeEffectiveness(600);
 assert.ok(mid<1&&mid>.55);
});

test('braking power heats a rotating brake assembly',()=>{
 const result=stepBrakeThermalState({temperatureC:100,brakeTorqueNm:500,wheelOmegaRadS:40,dtSeconds:.01});
 assert.ok(result.temperatureC>100);
 assert.equal(result.frictionPowerW,20000);
 assert.ok(result.heatInputW>0);
});

test('brake heat generation is independent of wheel rotation direction',()=>{
 const forward=stepBrakeThermalState({brakeTorqueNm:300,wheelOmegaRadS:25,dtSeconds:.01});
 const reverse=stepBrakeThermalState({brakeTorqueNm:300,wheelOmegaRadS:-25,dtSeconds:.01});
 assert.equal(forward.temperatureC,reverse.temperatureC);
});

test('a stationary brake does not generate friction heat',()=>{
 const result=stepBrakeThermalState({temperatureC:200,brakeTorqueNm:1000,wheelOmegaRadS:0,vehicleSpeedMps:0});
 assert.equal(result.heatInputW,0);
 assert.ok(result.temperatureC<200);
});

test('airflow increases cooling compared with a stationary vehicle',()=>{
 const still=stepBrakeThermalState({temperatureC:300,ambientTemperatureC:20,brakeTorqueNm:0,vehicleSpeedMps:0});
 const fast=stepBrakeThermalState({temperatureC:300,ambientTemperatureC:20,brakeTorqueNm:0,vehicleSpeedMps:50});
 assert.ok(fast.temperatureC<still.temperatureC);
});

test('thermal state approaches ambient without crossing it during cooling',()=>{
 const result=stepBrakeThermalState({temperatureC:21,ambientTemperatureC:20,coolingCoefficientWPerC:1000,airflowCoolingWPerCPerMps:0,thermalCapacityJPerC:10000,dtSeconds:.05});
 assert.ok(result.temperatureC>=20);
 assert.ok(result.temperatureC<21);
});

test('extreme cooling rates remain stable and do not overshoot ambient',()=>{
 const result=stepBrakeThermalState({temperatureC:900,ambientTemperatureC:20,coolingCoefficientWPerC:1e12,airflowCoolingWPerCPerMps:0,thermalCapacityJPerC:100,dtSeconds:.05});
 assert.equal(result.temperatureC,20);
 assert.ok(Number.isFinite(result.netHeatJ));
});

test('continuous heat input and cooling approach the analytic equilibrium',()=>{
 const result=stepBrakeThermalState({temperatureC:20,ambientTemperatureC:20,brakeTorqueNm:100,wheelOmegaRadS:10,heatTransferFraction:1,coolingCoefficientWPerC:100,airflowCoolingWPerCPerMps:0,thermalCapacityJPerC:1000,dtSeconds:.05});
 const equilibrium=20+1000/100;
 assert.ok(result.temperatureC>20&&result.temperatureC<equilibrium);
 const expected=equilibrium+(20-equilibrium)*Math.exp(-100*.05/1000);
 assert.ok(Math.abs(result.temperatureC-expected)<1e-12);
});

test('invalid timestep and thermal capacity fail clearly',()=>{
 assert.throws(()=>stepBrakeThermalState({dtSeconds:0}),RangeError);
 assert.throws(()=>stepBrakeThermalState({thermalCapacityJPerC:0}),TypeError);
});

test('malformed optional values recover to finite thermal outputs',()=>{
 const result=stepBrakeThermalState({temperatureC:NaN,brakeTorqueNm:Infinity,wheelOmegaRadS:NaN,vehicleSpeedMps:NaN});
 for(const value of Object.values(result))assert.ok(Number.isFinite(value));
});
