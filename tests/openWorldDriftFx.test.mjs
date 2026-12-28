import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpenWorldDriftFx} from '../src/openWorldDriftFx.js';
test('asphalt drift produces restrained rubber smoke',()=>{
 const fx=sampleOpenWorldDriftFx('asphalt');
 assert.equal(fx.surface,'asphalt');assert.deepEqual(fx.color,[.34,.36,.38]);assert.ok(fx.lifetime>1);
});
test('wet asphalt shifts smoke toward cool low-lift steam',()=>{
 const dry=sampleOpenWorldDriftFx('asphalt');
 const wet=sampleOpenWorldDriftFx('wetAsphalt',{wetness:.8});
 assert.ok(wet.color[2]>dry.color[2]);assert.ok(wet.lift>dry.lift);assert.ok(wet.lifetime<dry.lifetime);
});
test('loose surfaces produce destination-appropriate dust',()=>{
 const dirt=sampleOpenWorldDriftFx('dirt'),sand=sampleOpenWorldDriftFx('sand'),snow=sampleOpenWorldDriftFx('snow');
 assert.ok(dirt.color[0]>dirt.color[2]);assert.ok(sand.spread>dirt.spread);assert.ok(snow.color[2]>dirt.color[2]);
});
test('all surface responses remain finite and bounded',()=>{
 for(const surface of ['asphalt','wetAsphalt','concrete','dirt','gravel','sand','mud','grass','rock','snow','unknown']){
  const fx=sampleOpenWorldDriftFx(surface,{wetness:4});
  for(const n of [...fx.color,fx.lifetime,fx.lift,fx.spread,fx.emissionInterval])assert.ok(Number.isFinite(n));
  assert.ok(fx.lifetime>=.55&&fx.lifetime<=1.5);assert.ok(fx.spread>=.12&&fx.spread<=.8);
 }
});
test('invalid wetness safely falls back to dry profile',()=>{
 assert.deepEqual(sampleOpenWorldDriftFx('asphalt',{wetness:NaN}),sampleOpenWorldDriftFx('asphalt'));
});
