import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileMistProfile,getMistParticleCount} from '../src/mobileMistQuality.js';
test('mobile mist count and visual density scale by tier',()=>{
 const a=getMobileMistProfile(0),b=getMobileMistProfile(1),c=getMobileMistProfile(2);
 assert.ok(a.count>b.count&&b.count>c.count);
 assert.ok(a.size>b.size&&b.size>c.size);
 assert.ok(a.opacity>b.opacity&&b.opacity>c.opacity);
});
test('desktop mist retains the original particle count',()=>{
 assert.equal(getMistParticleCount({mobile:false,desktopCount:48}),48);
});
test('mist count clamps invalid tiers',()=>{
 assert.equal(getMistParticleCount({mobile:true,qualityTier:99}),24);
 assert.equal(getMistParticleCount({mobile:true,qualityTier:-1}),48);
});
