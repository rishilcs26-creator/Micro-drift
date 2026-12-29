import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileBloomProfile} from '../src/mobileBloomQuality.js';

test('mobile bloom tiers progressively reduce intensity and disable on lowest tier',()=>{
 const a=getMobileBloomProfile(0),b=getMobileBloomProfile(1),c=getMobileBloomProfile(2);
 assert.ok(a.intensity>b.intensity&&b.intensity>c.intensity);
 assert.equal(a.enabled,true);
 assert.equal(b.enabled,true);
 assert.equal(c.enabled,false);
});
test('mobile bloom thresholds rise as quality is reduced',()=>{
 const a=getMobileBloomProfile(0),b=getMobileBloomProfile(1),c=getMobileBloomProfile(2);
 assert.ok(a.threshold<b.threshold&&b.threshold<c.threshold);
});
test('mobile bloom profiles remain bounded for invalid quality tiers',()=>{
 assert.deepEqual(getMobileBloomProfile(-1),getMobileBloomProfile(0));
 assert.deepEqual(getMobileBloomProfile(99),getMobileBloomProfile(2));
});

test('mobile SSAO is enabled only on tiers with a bounded low-resolution budget',()=>{
 const a=getMobileBloomProfile(0),b=getMobileBloomProfile(1),c=getMobileBloomProfile(2);
 assert.equal(a.ssaoEnabled,true);
 assert.equal(b.ssaoEnabled,true);
 assert.equal(c.ssaoEnabled,false);
 assert.ok(a.ssaoIntensity>b.ssaoIntensity&&b.ssaoIntensity>c.ssaoIntensity);
 assert.ok(a.ssaoResolutionScale>b.ssaoResolutionScale&&b.ssaoResolutionScale>c.ssaoResolutionScale);
});

test('mobile SMAA remains enabled on usable tiers and is disabled at minimum quality',()=>{
 const a=getMobileBloomProfile(0),b=getMobileBloomProfile(1),c=getMobileBloomProfile(2);
 assert.equal(a.smaaEnabled,true);
 assert.equal(b.smaaEnabled,true);
 assert.equal(c.smaaEnabled,false);
});
