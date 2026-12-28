import test from 'node:test';
import assert from 'node:assert/strict';
import {stepSurfaceWetness,createWeatherSurfaceState} from '../src/weatherSurfaceState.js';
test('dry surfaces remain dry without rain',()=>assert.equal(stepSurfaceWetness({wetness:0,rainIntensity:0,dtSeconds:10}),0));
test('rain raises wetness monotonically toward saturation',()=>{
 const a=stepSurfaceWetness({wetness:0,rainIntensity:1,dtSeconds:10});
 const b=stepSurfaceWetness({wetness:a,rainIntensity:1,dtSeconds:10});
 assert.ok(a>0&&a<1);assert.ok(b>a&&b<1);
});
test('surface dries after rain stops',()=>{
 const wet=stepSurfaceWetness({wetness:.9,rainIntensity:0,dtSeconds:30});assert.ok(wet<.9&&wet>0);
});
test('closed-form update is independent of frame subdivision',()=>{
 const one=stepSurfaceWetness({wetness:.2,rainIntensity:.65,dtSeconds:12});let many=.2;
 for(let i=0;i<120;i++)many=stepSurfaceWetness({wetness:many,rainIntensity:.65,dtSeconds:.1});
 assert.ok(Math.abs(one-many)<1e-12);
});
test('rain and wetness are clamped to the normalized range',()=>{
 assert.equal(stepSurfaceWetness({wetness:4,rainIntensity:0,dtSeconds:0}),1);
 assert.equal(stepSurfaceWetness({wetness:-1,rainIntensity:1,dtSeconds:0}),0);
 const state=createWeatherSurfaceState();assert.equal(state.setRainIntensity(3),1);assert.equal(state.getState().rainIntensity,1);
});
test('weather state advances, dries, and resets deterministically',()=>{
 const state=createWeatherSurfaceState();state.setRainIntensity(.8);const rainy=state.step(5);
 assert.ok(rainy.wetness>0);state.setRainIntensity(0);assert.ok(state.step(5).wetness<rainy.wetness);
 assert.deepEqual(state.reset(),{wetness:0,rainIntensity:0});
});
test('invalid time and rates are rejected',()=>{
 assert.throws(()=>stepSurfaceWetness({dtSeconds:-1}),RangeError);
 assert.throws(()=>stepSurfaceWetness({dtSeconds:1,wettingRate:0}),RangeError);
 assert.throws(()=>createWeatherSurfaceState({dryingRate:0}),RangeError);
});
