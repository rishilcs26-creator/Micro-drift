import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpenWorldRoadWetnessResponse} from '../src/openWorldRoadWetness.js';

test('dry asphalt remains rough and has no wet reflections',()=>{
 const dry=sampleOpenWorldRoadWetnessResponse({wetness:0,rainIntensity:0,nightBlend:0});
 assert.equal(dry.wetness,0);assert.equal(dry.reflectionStrength,0);assert.equal(dry.puddleContrast,0);assert.equal(dry.roughness,.86);
});
test('rain and accumulated wetness lower roughness and strengthen reflective sheen',()=>{
 const damp=sampleOpenWorldRoadWetnessResponse({wetness:.25,rainIntensity:.1,nightBlend:0});
 const rainy=sampleOpenWorldRoadWetnessResponse({wetness:.8,rainIntensity:.7,nightBlend:0});
 assert.ok(rainy.wetness>damp.wetness);assert.ok(rainy.reflectionStrength>damp.reflectionStrength);
 assert.ok(rainy.roughness<damp.roughness);assert.ok(rainy.puddleContrast>damp.puddleContrast);
});
test('night lighting strengthens wet-road reflections while keeping all controls bounded',()=>{
 const day=sampleOpenWorldRoadWetnessResponse({wetness:.7,nightBlend:0});
 const night=sampleOpenWorldRoadWetnessResponse({wetness:.7,nightBlend:1});
 assert.ok(night.reflectionStrength>day.reflectionStrength);
 for(const value of Object.values(night))assert.ok(value>=0&&value<=1);
});
test('malformed weather values safely produce dry asphalt response',()=>{
 const response=sampleOpenWorldRoadWetnessResponse({wetness:NaN,rainIntensity:Infinity,nightBlend:NaN});
 assert.equal(response.wetness,0);assert.equal(response.reflectionStrength,0);
});

test('world rebuild releases prior road wetness material registrations',async()=>{
 const {readFileSync}=await import('node:fs');
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/setWorldEnvironmentState\('weatherMaterials',\[\]\);setWorldEnvironmentState\('roadWetnessMaterials',\[\]\);setWorldEnvironmentState\('weatherBaseFog',null\)/);\n assert.match(main,/getWorldEnvironmentState\('weatherMaterials'\)\?\?\[\]/);\n assert.match(main,/getWorldEnvironmentState\('roadWetnessMaterials'\)\?\?\[\]/);
});
