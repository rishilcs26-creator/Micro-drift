import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleMobileAtmosphereGrade} from '../src/mobileAtmosphere.js';

test('mobile atmosphere stays finite and bounded across quality tiers',()=>{
 for(let qualityTier=0;qualityTier<3;qualityTier++){
  const grade=sampleMobileAtmosphereGrade({qualityTier,sunHeight:.6,rainIntensity:.4,mistIntensity:.7});
  assert.ok(Number.isFinite(grade.near)&&grade.near>0);
  assert.ok(Number.isFinite(grade.far)&&grade.far>grade.near);
  assert.ok(grade.exposure>=.84&&grade.exposure<=1.16);
 }
});
test('mist increases atmospheric depth without changing the base scene geometry',()=>{
 const clear=sampleMobileAtmosphereGrade({mistIntensity:0});
 const mist=sampleMobileAtmosphereGrade({mistIntensity:1});
 assert.ok(mist.far<clear.far);
 assert.ok(mist.weatherVeil>clear.weatherVeil);
 assert.notEqual(mist.fogColor,clear.fogColor);
});
test('night and golden-hour conditions produce distinct fog and sky grades',()=>{
 const day=sampleMobileAtmosphereGrade({sunHeight:.9,nightBlend:0});
 const night=sampleMobileAtmosphereGrade({sunHeight:-.8,nightBlend:1});
 assert.notEqual(day.fogColor,night.fogColor);
 assert.notEqual(day.backgroundColor,night.backgroundColor);
});
test('invalid atmosphere inputs fail safely to finite defaults',()=>{
 const grade=sampleMobileAtmosphereGrade({sunHeight:Infinity,nightBlend:NaN,rainIntensity:NaN,mistIntensity:NaN,qualityTier:99,near:NaN,far:NaN});
 for(const value of Object.values(grade))assert.ok(Number.isFinite(value));
 assert.ok(grade.far>grade.near);
});
