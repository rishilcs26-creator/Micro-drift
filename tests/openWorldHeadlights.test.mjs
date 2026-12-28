import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpenWorldHeadlights} from '../src/openWorldHeadlights.js';
test('headlamps remain subdued in daylight and switch on smoothly at night',()=>{
 const day=sampleOpenWorldHeadlights(0),twilight=sampleOpenWorldHeadlights(.08),night=sampleOpenWorldHeadlights(1);
 assert.equal(day.enabled,false);assert.equal(day.spotIntensity,0);assert.equal(day.beamOpacity,0);
 assert.equal(twilight.enabled,true);assert.ok(twilight.spotIntensity>0&&twilight.spotIntensity<night.spotIntensity);
 assert.ok(night.spotIntensity>50&&night.beamOpacity>0);
});
test('rain and mist adjust reach and atmospheric beam strength safely',()=>{
 const clear=sampleOpenWorldHeadlights(1,0,0),wet=sampleOpenWorldHeadlights(1,1,1);
 assert.ok(wet.range<clear.range);assert.ok(wet.beamOpacity>clear.beamOpacity);assert.ok(wet.spotIntensity>clear.spotIntensity);
});
test('invalid inputs fall back safely and output remains bounded',()=>{
 const invalid=sampleOpenWorldHeadlights(NaN,Infinity,-1);
 assert.equal(invalid.enabled,false);assert.equal(invalid.spotIntensity,0);assert.ok(Number.isFinite(invalid.range));
 for(const value of [-1,0,.5,1,2]){const result=sampleOpenWorldHeadlights(value,value,value);assert.ok(result.spotIntensity>=0&&result.spotIntensity<=60);assert.ok(result.beamOpacity>=0&&result.beamOpacity<=.08);assert.ok(result.range>=34&&result.range<=82);}
});
test('daylight-to-night interpolation is deterministic and immutable',()=>{
 const a=sampleOpenWorldHeadlights(.72,.3,.4),b=sampleOpenWorldHeadlights(.72,.3,.4);
 assert.deepEqual(a,b);assert.ok(Object.isFrozen(a));
});
