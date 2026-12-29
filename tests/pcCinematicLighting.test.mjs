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
test('golden-hour colour warmth rises around low sun angles',()=>{
 const dawn=samplePCCinematicLighting({sunHeight:.18});
 const noon=samplePCCinematicLighting({sunHeight:.95});
 assert.ok(dawn.goldenHour>noon.goldenHour);
 assert.notEqual(dawn.sunColor,noon.sunColor);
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
});
