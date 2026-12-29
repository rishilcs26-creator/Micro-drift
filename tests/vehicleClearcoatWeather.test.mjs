import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleVehicleClearcoatWeather} from '../src/vehicleClearcoatWeather.js';
test('wet weather sharpens clearcoat and increases reflected environment response',()=>{
 const dry=sampleVehicleClearcoatWeather({wetness:0,rainIntensity:0,baseClearcoat:.7,baseRoughness:.3,baseEnvMapIntensity:1});
 const wet=sampleVehicleClearcoatWeather({wetness:1,rainIntensity:1,baseClearcoat:.7,baseRoughness:.3,baseEnvMapIntensity:1});
 assert.equal(dry.clearcoat,.7);
 assert.ok(wet.clearcoat>dry.clearcoat);
 assert.ok(wet.clearcoatRoughness<dry.clearcoatRoughness);
 assert.ok(wet.envMapIntensity>dry.envMapIntensity);
});
test('response is bounded and sanitizes invalid weather input',()=>{
 const value=sampleVehicleClearcoatWeather({wetness:Infinity,rainIntensity:NaN,baseClearcoat:8,baseRoughness:-4,baseEnvMapIntensity:9});
 assert.deepEqual(value,{wetness:0,rainIntensity:0,clearcoat:1,clearcoatRoughness:.015,envMapIntensity:4});
});
