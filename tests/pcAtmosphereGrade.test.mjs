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
test('golden hour is identified separately from full daylight',()=>{
 const dawn=samplePCAtmosphereGrade({sunHeight:.24});
 const noon=samplePCAtmosphereGrade({sunHeight:.95});
 assert.ok(dawn.goldenHour>noon.goldenHour);
 assert.ok(noon.daylight>dawn.daylight);
});
test('rain and mist deepen atmospheric veil without destabilising exposure',()=>{
 const clear=samplePCAtmosphereGrade({sunHeight:.7});
 const storm=samplePCAtmosphereGrade({sunHeight:.7,rainIntensity:1,mistIntensity:1});
 assert.ok(storm.weatherVeil>clear.weatherVeil);
 assert.ok(storm.fogDensityScale>clear.fogDensityScale);
 assert.ok(storm.exposure<clear.exposure);
});
test('damaged weather inputs are clamped safely',()=>{
 const g=samplePCAtmosphereGrade({sunHeight:Infinity,rainIntensity:NaN,mistIntensity:-10});
 assert.ok(Number.isFinite(g.exposure));
 assert.equal(g.weatherVeil,0);
});
