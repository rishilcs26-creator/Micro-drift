import test from 'node:test';
import assert from 'node:assert/strict';
import { stepBrakeThermalSystemFromLiveTelemetry } from '../src/fullScaleBrakeTelemetryAdapter.js';

function makeSystem(){
 let last;
 return {step(value){last=value;return value;},getLast(){return last;}};
}

test('passes measured applied torque and wheel speed into the thermal system in FL FR RL RR order',()=>{
 const system=makeSystem();
 const result=stepBrakeThermalSystemFromLiveTelemetry(system,{
  appliedBrakeTorquesNm:[100,200,300,400],
  measuredWheelAngularSpeedsRadS:[-10,20,-30,40],
  vehicleSpeedMps:15,dtSeconds:1/120,ambientTemperatureC:22
 });
 assert.deepEqual(result.brakeTorquesNm,[200,400,100,300]);
 assert.deepEqual(result.wheelOmegaRadS,[20,40,-10,-30]);
 assert.equal(result.vehicleSpeedMps,15);
 assert.equal(result.ambientTemperatureC,22);
});

test('preserves signed measured wheel angular velocity',()=>{
 const system=makeSystem();
 const result=stepBrakeThermalSystemFromLiveTelemetry(system,{
  appliedBrakeTorquesNm:[1,2,3,4],
  measuredWheelAngularSpeedsRadS:[-1,-2,3,4],
  vehicleSpeedMps:0,dtSeconds:.01
 });
 assert.deepEqual(result.wheelOmegaRadS,[-2,4,-1,3]);
});

test('does not accept pedal requests as an implicit torque substitute',()=>{
 const system=makeSystem();
 assert.throws(()=>stepBrakeThermalSystemFromLiveTelemetry(system,{
  brakePedal:1,brakeTorquesNm:[1,2,3,4],wheelAngularSpeedsRadS:[1,2,3,4],
  vehicleSpeedMps:1,dtSeconds:.01
 }),TypeError);
});

test('requires a thermal system and valid vehicle speed and timestep',()=>{
 assert.throws(()=>stepBrakeThermalSystemFromLiveTelemetry(null,{}),TypeError);
 const system=makeSystem();
 const base={appliedBrakeTorquesNm:[1,2,3,4],measuredWheelAngularSpeedsRadS:[1,2,3,4],vehicleSpeedMps:1,dtSeconds:.01};
 assert.throws(()=>stepBrakeThermalSystemFromLiveTelemetry(system,{...base,vehicleSpeedMps:-1}),RangeError);
 assert.throws(()=>stepBrakeThermalSystemFromLiveTelemetry(system,{...base,dtSeconds:0}),RangeError);
});

test('rejects missing or incomplete wheel telemetry arrays',()=>{
 const system=makeSystem();
 assert.throws(()=>stepBrakeThermalSystemFromLiveTelemetry(system,{
  appliedBrakeTorquesNm:[1,2,3],measuredWheelAngularSpeedsRadS:[1,2,3,4],vehicleSpeedMps:1,dtSeconds:.01
 }),TypeError);
});
