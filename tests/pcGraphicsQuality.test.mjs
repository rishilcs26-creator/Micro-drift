import test from 'node:test';
import assert from 'node:assert/strict';
import {PC_GRAPHICS_PROFILES,selectPCGraphicsProfile} from '../src/pcGraphicsQuality.js';
import {readFile} from 'node:fs/promises';
test('desktop quality profiles scale pixel ratio, shadows and reflection capture',()=>{
 assert.equal(PC_GRAPHICS_PROFILES.standard.shadowMapSize,2048);
 assert.ok(PC_GRAPHICS_PROFILES.high.shadowMapSize>PC_GRAPHICS_PROFILES.standard.shadowMapSize);
 assert.ok(PC_GRAPHICS_PROFILES.ultra.shadowMapSize>PC_GRAPHICS_PROFILES.high.shadowMapSize);
 assert.equal(PC_GRAPHICS_PROFILES.ultra.maxPixelRatio,2);
 assert.deepEqual([128,256,512],[PC_GRAPHICS_PROFILES.standard.reflectionSize,PC_GRAPHICS_PROFILES.high.reflectionSize,PC_GRAPHICS_PROFILES.ultra.reflectionSize]);
});
test('desktop profile selection respects conservative hardware tiers',()=>{
 assert.equal(selectPCGraphicsProfile({hardwareConcurrency:4,deviceMemory:4}).id,'standard');
 assert.equal(selectPCGraphicsProfile({hardwareConcurrency:8,deviceMemory:8,devicePixelRatio:2}).id,'high');
 assert.equal(selectPCGraphicsProfile({hardwareConcurrency:16,deviceMemory:32,devicePixelRatio:3}).id,'ultra');
 assert.equal(selectPCGraphicsProfile({hardwareConcurrency:16,deviceMemory:32,devicePixelRatio:3}).pixelRatio,2);
});
test('unknown memory does not assume an ultra tier',()=>{
 assert.equal(selectPCGraphicsProfile({hardwareConcurrency:16,deviceMemory:null}).id,'high');
});
test('desktop renderer uses PC quality profile rather than a viewport-width heuristic',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/selectPCGraphicsProfile/);
 assert.match(source,/const mobileGraphics=\/iPhone\|iPad\|iPod\|Android\/i\.test\(navigator\.userAgent\)/);
 assert.match(source,/pcGraphicsProfile\.shadowMapSize/);
});
