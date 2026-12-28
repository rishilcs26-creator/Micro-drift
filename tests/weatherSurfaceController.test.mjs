import test from 'node:test';
import assert from 'node:assert/strict';
import {createWeatherSurfaceController} from '../src/weatherSurfaceController.js';

test('registered surfaces receive current wetness and deterministic updates',()=>{
 const weather=createWeatherSurfaceController(),values=[];
 weather.registerSurface('road-a',value=>values.push(value));
 weather.setRainIntensity(1);
 const state=weather.step(4);
 assert.ok(state.wetness>0);
 assert.equal(values.at(-1),state.wetness);
});
test('multiple materials stay synchronized and can be unregistered independently',()=>{
 const weather=createWeatherSurfaceController(),a=[],b=[];
 const removeA=weather.registerSurface('asphalt-a',value=>a.push(value));
 weather.registerSurface('asphalt-b',{setWetness:value=>b.push(value)});
 weather.setRainIntensity(.7);weather.step(3);
 assert.equal(a.at(-1),b.at(-1));
 assert.equal(removeA(),true);
 weather.step(1);
 assert.equal(a.length,2);
 assert.equal(b.length,3);
 assert.equal(weather.getSurfaceCount(),1);
 assert.equal(weather.unregisterSurface('asphalt-b'),true);
 assert.equal(weather.getSurfaceCount(),0);
});
test('newly registered surfaces immediately inherit current weather state',()=>{
 const weather=createWeatherSurfaceController();
 weather.setRainIntensity(1);const state=weather.step(2),received=[];
 weather.registerSurface('late-road',value=>received.push(value));
 assert.deepEqual(received,[state.wetness]);
});
test('invalid and duplicate registrations are rejected without corrupting registry',()=>{
 const weather=createWeatherSurfaceController();
 assert.throws(()=>weather.registerSurface('',()=>{}),TypeError);
 assert.throws(()=>weather.registerSurface('road',{}),TypeError);
 weather.registerSurface('road',()=>{});
 assert.throws(()=>weather.registerSurface('road',()=>{}),/already registered/);
 assert.equal(weather.getSurfaceCount(),1);
});
test('reset propagates dry state to every registered surface',()=>{
 const weather=createWeatherSurfaceController(),values=[];
 weather.registerSurface('road',value=>values.push(value));
 weather.setRainIntensity(1);weather.step(8);
 const reset=weather.reset();
 assert.equal(reset.wetness,0);
 assert.equal(values.at(-1),0);
});
test('dispose is idempotent and prevents future updates or registrations',()=>{
 const weather=createWeatherSurfaceController();
 weather.registerSurface('road',()=>{});
 weather.dispose();weather.dispose();
 assert.throws(()=>weather.step(1),/disposed/);
 assert.throws(()=>weather.registerSurface('new',()=>{}),/disposed/);
});
test('invalid timestep propagates from the deterministic weather model',()=>{
 const weather=createWeatherSurfaceController();
 assert.throws(()=>weather.step(-.1),RangeError);
});
