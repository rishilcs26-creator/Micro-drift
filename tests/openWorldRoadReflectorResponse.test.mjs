import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpenWorldRoadReflectorResponse} from '../src/openWorldRoadReflectorResponse.js';

test('reflectors brighten progressively as ambient light falls',()=>{
 const day=sampleOpenWorldRoadReflectorResponse({nightBlend:0});
 const dusk=sampleOpenWorldRoadReflectorResponse({nightBlend:.5});
 const night=sampleOpenWorldRoadReflectorResponse({nightBlend:1});
 assert.ok(day.emissiveIntensity<dusk.emissiveIntensity);
 assert.ok(dusk.emissiveIntensity<night.emissiveIntensity);
});
test('rain and mist increase reflective visibility without unbounded values',()=>{
 const clear=sampleOpenWorldRoadReflectorResponse({nightBlend:.8});
 const storm=sampleOpenWorldRoadReflectorResponse({nightBlend:.8,rainIntensity:1,mistIntensity:1,wetness:1});
 assert.ok(storm.emissiveIntensity>clear.emissiveIntensity);
 assert.ok(storm.emissiveIntensity<=2.4);
 assert.ok(storm.roughness>=.12&&storm.roughness<=.9);
});
test('sanitises malformed inputs and clamps environmental values',()=>{
 const a=sampleOpenWorldRoadReflectorResponse({nightBlend:Infinity,rainIntensity:NaN,mistIntensity:-5,wetness:8});
 const b=sampleOpenWorldRoadReflectorResponse({});
 assert.deepEqual(a,b);
});
