import test from 'node:test';
import assert from 'node:assert/strict';
import {stepClutchThermalState} from '../src/clutchThermals.js';

test('clutch slip and load increase clutch temperature and wear',()=>{
 const a=stepClutchThermalState(22,.1,{slip:0,load:.2});
 const b=stepClutchThermalState(22,.1,{slip:1,load:1});
 assert.ok(b.temperature>a.temperature);assert.ok(b.wear>a.wear);
});
test('cooling reduces clutch temperature relative to heat generation',()=>{
 const hot=stepClutchThermalState(180,.1,{slip:.2,load:.3,coolingEfficiency:2});
 const insulated=stepClutchThermalState(180,.1,{slip:.2,load:.3,coolingEfficiency:.1});
 assert.ok(hot.temperature<insulated.temperature);
});
test('thermal severity and torque capacity degrade progressively',()=>{
 const cool=stepClutchThermalState(80,.01,{});
 const hot=stepClutchThermalState(205,.01,{});
 assert.equal(cool.severity,0);assert.ok(hot.severity>cool.severity);
 assert.ok(hot.torqueFactor<cool.torqueFactor);assert.equal(hot.overheat,true);
});
test('invalid telemetry remains finite and bounded',()=>{
 const r=stepClutchThermalState(NaN,NaN,{slip:NaN,load:Infinity,ambientTemperature:NaN,coolingEfficiency:NaN});
 for(const v of Object.values(r))if(typeof v==='number')assert.ok(Number.isFinite(v));
 assert.ok(r.temperature>=-10&&r.temperature<=320&&r.torqueFactor>=.42&&r.torqueFactor<=1);
});
