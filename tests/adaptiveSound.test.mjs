import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleAdaptiveSoundMix} from '../src/adaptiveSound.js';

test('wind ambience rises smoothly with speed and wind exposure',()=>{
 const slow=sampleAdaptiveSoundMix({speed:4});
 const fast=sampleAdaptiveSoundMix({speed:48,windSpeed:20});
 assert.ok(fast.windGain>slow.windGain);
 assert.ok(fast.windRate>slow.windRate);
});

test('drift and wheelspin layers respond to slip and launch demand',()=>{
 const calm=sampleAdaptiveSoundMix({speed:30,throttle:.7});
 const drift=sampleAdaptiveSoundMix({speed:30,throttle:.7,slipAngle:.72});
 const launch=sampleAdaptiveSoundMix({speed:20,throttle:1,boost:true,wheelSlipRatio:.9});
 assert.ok(drift.driftGain>calm.driftGain);
 assert.ok(launch.wheelspinGain>0);
});

test('surface character changes the adaptive tyre sound profile',()=>{
 const asphalt=sampleAdaptiveSoundMix({speed:35,surface:'asphalt'});
 const gravel=sampleAdaptiveSoundMix({speed:35,surface:'gravel'});
 const snow=sampleAdaptiveSoundMix({speed:35,surface:'snow'});
 assert.ok(gravel.surfaceTone>asphalt.surfaceTone);
 assert.ok(snow.surfaceTone<asphalt.surfaceTone);
});

test('airborne state suppresses tyre drift and bounds all mix controls',()=>{
 const airborne=sampleAdaptiveSoundMix({speed:90,slipAngle:2,wheelSlipRatio:4,airborne:true,windSpeed:100});
 assert.equal(airborne.driftGain,0);
 assert.equal(airborne.airborne,true);
 for(const key of ['windGain','windRate','driftGain','driftRate','wheelspinGain','wheelspinRate'])
  assert.ok(Number.isFinite(airborne[key]));
 assert.ok(airborne.windGain<=.25);
 assert.ok(airborne.wheelspinGain<=.22);
});

test('malformed telemetry falls back to finite neutral values',()=>{
 const mix=sampleAdaptiveSoundMix({speed:NaN,throttle:Infinity,slipAngle:NaN,wheelSlipRatio:NaN,surface:'unknown'});
 assert.equal(mix.windGain,.018);
 assert.equal(mix.driftGain,0);
 assert.equal(mix.surfaceTone,1);
});
