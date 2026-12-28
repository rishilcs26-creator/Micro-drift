import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleOpenWorldFoliageWind} from '../src/openWorldFoliage.js';

test('foliage wind is deterministic and bounded for destination weather',()=>{
 const profile={windX:2.8,windZ:-1.2,phase:1.1};
 const a=sampleOpenWorldFoliageWind(profile,42),b=sampleOpenWorldFoliageWind(profile,42);
 assert.deepEqual(a,b);
 assert.ok(a.sway>0&&a.sway<=1);
 assert.ok(Math.abs(Math.hypot(a.x,a.z)-1)<1e-12);
});

test('calm weather leaves foliage still without unstable direction values',()=>{
 assert.deepEqual(sampleOpenWorldFoliageWind({windX:0,windZ:0},15),{x:0,z:0,sway:0,gust:0});
 assert.deepEqual(sampleOpenWorldFoliageWind(null,15),{x:0,z:0,sway:0,gust:0});
});

test('invalid elapsed time and extreme wind remain safe',()=>{
 const sample=sampleOpenWorldFoliageWind({windX:10000,windZ:0,phase:0},NaN);
 assert.equal(sample.x,1);assert.equal(sample.z,0);assert.equal(sample.sway,1);
 assert.ok(sample.gust>=.72&&sample.gust<=1);
});
