import test from 'node:test';
import assert from 'node:assert/strict';
import {samplePCAtmosphereGrade} from '../src/pcAtmosphereGrade.js';

test('PC atmospheric grade remains finite and bounded through day, dusk and night',()=>{
 for(const sunHeight of [-1,-.4,0,.3,.7,1]){
  const g=samplePCAtmosphereGrade({sunHeight});
  assert.ok(Number.isFinite(g.exposure));
  assert.ok(g.exposure>=.78&&g.exposure<=1.22);
  assert.ok(Number.isInteger(g.fogColor));
  assert.ok(g.fogDensityScale>=1);
 }
});
test('atmospheric golden-hour contribution is symmetric at sunrise and sunset',()=>{
 const sunrise=samplePCAtmosphereGrade({sunHeight:.12});
 const sunset=samplePCAtmosphereGrade({sunHeight:-.12});
 const noon=samplePCAtmosphereGrade({sunHeight:.95});
 const midnight=samplePCAtmosphereGrade({sunHeight:-.95});
 assert.ok(sunrise.goldenHour>noon.goldenHour);
 assert.ok(sunset.goldenHour>midnight.goldenHour);
 assert.ok(Math.abs(sunrise.goldenHour-sunset.goldenHour)<1e-12);
 assert.equal(noon.goldenHour,0);
 assert.equal(midnight.goldenHour,0);
 assert.ok(noon.daylight>sunrise.daylight);
 assert.equal(sunrise.fogTintStrength,sunset.fogTintStrength);
 assert.equal(noon.fogTintStrength,0);
 assert.equal(midnight.fogTintStrength,0);
 assert.ok(sunrise.fogTintStrength<=.24);
});
test('rain and mist deepen atmospheric veil without destabilising exposure',()=>{
 const clear=samplePCAtmosphereGrade({sunHeight:.7});
 const storm=samplePCAtmosphereGrade({sunHeight:.7,rainIntensity:1,mistIntensity:1});
 assert.ok(storm.weatherVeil>clear.weatherVeil);
 assert.ok(storm.fogDensityScale>clear.fogDensityScale);
 assert.ok(storm.exposure<clear.exposure);
});
test('damaged weather and solar inputs are clamped safely and neutral',()=>{
 const g=samplePCAtmosphereGrade({sunHeight:Infinity,rainIntensity:NaN,mistIntensity:-10});
 assert.ok(Number.isFinite(g.exposure));
 assert.equal(g.weatherVeil,0);
 assert.equal(g.goldenHour,0);
});
