import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpenWorldGroundMoisture} from '../src/openWorldGroundMoisture.js';

test('dry weather leaves natural ground matte with no puddle mask',()=>{
 const result=sampleOpenWorldGroundMoisture({wetness:0});
 assert.deepEqual(result,{wetness:0,puddleIntensity:0,sheen:0});
});
test('mist and light dampness create restrained surface sheen without puddles',()=>{
 const result=sampleOpenWorldGroundMoisture({wetness:.12});
 assert.equal(result.puddleIntensity,0);
 assert.ok(result.sheen>0&&result.sheen<.1);
});
test('rain produces bounded, gradually increasing dampness and puddle response',()=>{
 const light=sampleOpenWorldGroundMoisture({wetness:.3});
 const heavy=sampleOpenWorldGroundMoisture({wetness:.9});
 assert.ok(heavy.puddleIntensity>light.puddleIntensity);
 assert.ok(heavy.sheen>light.sheen);
 for(const value of Object.values(heavy))assert.ok(value>=0&&value<=1);
});
test('invalid weather values safely resolve to dry ground and output is immutable',()=>{
 const result=sampleOpenWorldGroundMoisture({wetness:NaN});
 assert.deepEqual(result,{wetness:0,puddleIntensity:0,sheen:0});
 assert.ok(Object.isFrozen(result));
});
test('extreme wetness is clamped before calculating puddle intensity',()=>{
 const result=sampleOpenWorldGroundMoisture({wetness:4});
 assert.equal(result.wetness,1);
 assert.ok(result.puddleIntensity<=.58&&result.sheen<=.62);
});
