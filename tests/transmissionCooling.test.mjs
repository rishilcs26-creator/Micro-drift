import test from 'node:test';
import assert from 'node:assert/strict';
import {stepTransmissionThermalState} from '../src/transmissionCooling.js';

test('sustained clutch slip heats the transmission more than a fully coupled cruise',()=>{
 let slipping=.12,coupled=.12;
 for(let i=0;i<600;i++){
  slipping=stepTransmissionThermalState(slipping,1/60,{load:.7,clutchSlip:.9,speed:2}).temperature;
  coupled=stepTransmissionThermalState(coupled,1/60,{load:.7,clutchSlip:0,speed:2}).temperature;
 }
 assert.ok(slipping>coupled);
});
test('repeated gear changes add thermal work',()=>{
 const steady=stepTransmissionThermalState(.3,1/30,{load:.6,speed:12});
 const shifting=stepTransmissionThermalState(.3,1/30,{load:.6,speed:12,shifting:true});
 assert.ok(shifting.temperature>steady.temperature);
});
test('road-speed airflow improves transmission cooling',()=>{
 const stopped=stepTransmissionThermalState(.8,1/30,{load:0,speed:0});
 const moving=stepTransmissionThermalState(.8,1/30,{load:0,speed:32});
 assert.ok(moving.temperature<stopped.temperature);
 assert.ok(moving.coolingFactor>stopped.coolingFactor);
});
test('ambient temperature and cooling efficiency affect bounded heat balance',()=>{
 const cool=stepTransmissionThermalState(.25,1/30,{load:.2,ambientTemperature:5,coolingEfficiency:1.5});
 const hot=stepTransmissionThermalState(.25,1/30,{load:.2,ambientTemperature:42,coolingEfficiency:.7});
 assert.ok(hot.temperature>cool.temperature);
 assert.ok(cool.temperature>=0&&hot.temperature<=1);
});
test('invalid telemetry and non-positive delta remain finite',()=>{
 const state=stepTransmissionThermalState(NaN,1/60,{load:Infinity,clutchSlip:NaN,speed:NaN,ambientTemperature:NaN,coolingEfficiency:NaN});
 assert.ok(Number.isFinite(state.temperature)&&state.temperature>=0&&state.temperature<=1);
 assert.equal(stepTransmissionThermalState(.5,0).temperature,.5);
});
