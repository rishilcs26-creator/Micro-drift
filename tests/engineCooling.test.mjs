import test from 'node:test';
import assert from 'node:assert/strict';
import {stepEngineThermalState} from '../src/engineCooling.js';

test('engine heat rises under load and boost while remaining bounded',()=>{
 let temperature=.12;
 for(let i=0;i<1200;i++)temperature=stepEngineThermalState(temperature,1/60,{load:.9,boost:true,speed:8}).temperature;
 assert.ok(temperature>.12&&temperature<=1);
});
test('radiator airflow improves cooling at road speed',()=>{
 const idle=stepEngineThermalState(.82,1/30,{load:0,speed:0});
 const moving=stepEngineThermalState(.82,1/30,{load:0,speed:38});
 assert.ok(moving.temperature<idle.temperature);
 assert.ok(moving.coolingFactor>idle.coolingFactor);
});
test('automatic fan engages at high temperature and adds cooling',()=>{
 const passive=stepEngineThermalState(.8,1/30,{load:0,speed:0,fanThreshold:.9});
 const active=stepEngineThermalState(.8,1/30,{load:0,speed:0,fanThreshold:.68});
 assert.equal(active.fanActive,true);
 assert.equal(passive.fanActive,false);
 assert.ok(active.temperature<passive.temperature);
});
test('hot ambient conditions raise the thermal baseline without invalid values',()=>{
 const cool=stepEngineThermalState(.2,1/60,{load:0,speed:0,ambientTemperature:5});
 const hot=stepEngineThermalState(.2,1/60,{load:0,speed:0,ambientTemperature:42});
 assert.ok(hot.temperature>cool.temperature);
 assert.ok(Number.isFinite(hot.coolingFactor));
});
test('invalid telemetry and delta remain finite and deterministic',()=>{
 const state=stepEngineThermalState(NaN,1/60,{load:Infinity,speed:NaN,ambientTemperature:NaN,radiatorEfficiency:NaN});
 assert.ok(Number.isFinite(state.temperature)&&state.temperature>=0&&state.temperature<=1);
 assert.equal(stepEngineThermalState(.5,0).temperature,.5);
});
