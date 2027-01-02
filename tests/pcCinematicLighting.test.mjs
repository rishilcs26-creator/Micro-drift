import test from 'node:test';
import assert from 'node:assert/strict';
import {samplePCCinematicLighting} from '../src/pcCinematicLighting.js';

test('PC tiers produce bounded cinematic key/fill balance',()=>{
 for(const profile of ['standard','high','ultra']){
  const g=samplePCCinematicLighting({profile,sunHeight:.7});
  for(const key of ['keyScale','ambientScale','fillScale','shadowSoftness'])assert.ok(Number.isFinite(g[key]));
  assert.ok(g.keyScale>=.82&&g.keyScale<=1.08);
  assert.ok(g.fillScale<g.keyScale);
 }
});
test('golden-hour warmth is symmetric at sunrise and sunset',()=>{
 const sunrise=samplePCCinematicLighting({sunHeight:.12});
 const sunset=samplePCCinematicLighting({sunHeight:-.12});
 const noon=samplePCCinematicLighting({sunHeight:.95});
 const midnight=samplePCCinematicLighting({sunHeight:-.95});
 assert.ok(sunrise.goldenHour>noon.goldenHour);
 assert.ok(sunset.goldenHour>midnight.goldenHour);
 assert.ok(Math.abs(sunrise.goldenHour-sunset.goldenHour)<1e-12);
 assert.equal(noon.goldenHour,0);
 assert.equal(midnight.goldenHour,0);
 assert.notEqual(sunrise.sunColor,noon.sunColor);
 assert.notEqual(sunset.sunColor,midnight.sunColor);
});
test('golden-hour warmth remains profile-scaled without changing solar timing',()=>{
 const standard=samplePCCinematicLighting({profile:'standard',sunHeight:0});
 const ultra=samplePCCinematicLighting({profile:'ultra',sunHeight:0});
 assert.equal(standard.goldenHour,ultra.goldenHour);
 assert.ok(ultra.sunColor!==standard.sunColor);
});
test('rain and mist soften key light and cool the fill',()=>{
 const clear=samplePCCinematicLighting({sunHeight:.5});
 const storm=samplePCCinematicLighting({sunHeight:.5,rainIntensity:1,mistIntensity:1});
 assert.ok(storm.weatherVeil>clear.weatherVeil);
 assert.ok(storm.keyScale<clear.keyScale);
 assert.ok(storm.fillScale<clear.fillScale);
 assert.ok(storm.shadowSoftness>clear.shadowSoftness);
});
test('invalid inputs remain finite and bounded',()=>{
 const g=samplePCCinematicLighting({profile:'unknown',sunHeight:Infinity,rainIntensity:NaN,mistIntensity:-4,sunColor:0xffffff,fillColor:0});
 assert.ok(Number.isFinite(g.keyScale));
 assert.ok(Number.isFinite(g.shadowSoftness));
 assert.equal(g.weatherVeil,0);
 assert.equal(g.goldenHour,0);
});
