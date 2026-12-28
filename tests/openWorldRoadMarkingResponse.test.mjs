import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpenWorldRoadMarkingResponse} from '../src/openWorldRoadMarkingResponse.js';
test('dry daylight road paint remains restrained and matte',()=>{
 const s=sampleOpenWorldRoadMarkingResponse();
 assert.equal(s.emissiveIntensity,.015);assert.equal(s.roughness,.82);assert.equal(s.wetness,0);
});
test('night increases road-paint visibility through restrained emissive response',()=>{
 const day=sampleOpenWorldRoadMarkingResponse({nightBlend:0});
 const night=sampleOpenWorldRoadMarkingResponse({nightBlend:1});
 assert.ok(night.emissiveIntensity>day.emissiveIntensity);
 assert.equal(night.roughness,day.roughness);
});
test('rain and wet ground enrich reflected road markings',()=>{
 const dry=sampleOpenWorldRoadMarkingResponse({nightBlend:.3});
 const wet=sampleOpenWorldRoadMarkingResponse({nightBlend:.3,wetness:.8,rainIntensity:.5});
 assert.ok(wet.wetness>dry.wetness);assert.ok(wet.wetTint>dry.wetTint);
 assert.ok(wet.roughness<dry.roughness);
});
test('all outputs remain finite and bounded for invalid or extreme inputs',()=>{
 for(const input of [{nightBlend:NaN,wetness:Infinity,rainIntensity:-4},{nightBlend:8,wetness:4,rainIntensity:3},null]){
  const s=sampleOpenWorldRoadMarkingResponse(input||{});
  for(const value of Object.values(s))assert.ok(Number.isFinite(value));
  assert.ok(s.nightBlend>=0&&s.nightBlend<=1);assert.ok(s.wetness>=0&&s.wetness<=1);
  assert.ok(s.roughness>=.38&&s.roughness<=.82);assert.ok(s.emissiveIntensity>=0);
 }
});
