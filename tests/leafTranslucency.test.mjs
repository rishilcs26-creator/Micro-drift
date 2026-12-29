import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleLeafTransmission} from '../src/leafTranslucency.js';
test('clear daylight produces stronger leaf transmission than night',()=>{
 assert.ok(sampleLeafTransmission({sunIntensity:3.4,nightBlend:0})>sampleLeafTransmission({sunIntensity:0,nightBlend:1}));
});
test('rain and mist attenuate transmitted light',()=>{
 const clear=sampleLeafTransmission({sunIntensity:3.4,nightBlend:0});
 assert.ok(sampleLeafTransmission({sunIntensity:3.4,nightBlend:0,rainIntensity:.8,mistIntensity:.6})<clear);
});
test('transmission remains bounded for extreme or invalid weather',()=>{
 for(const input of [{sunIntensity:100,nightBlend:-2,rainIntensity:-4,mistIntensity:9},{sunIntensity:NaN,nightBlend:Infinity}]){
  const value=sampleLeafTransmission(input);assert.ok(value>=.08&&value<=.51);
 }
});
