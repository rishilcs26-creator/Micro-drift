import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileNightSkyProfile,getNightSkyStarCount} from '../src/mobileNightSky.js';
test('mobile night sky scales star density by quality tier',()=>{
 const a=getMobileNightSkyProfile(0),b=getMobileNightSkyProfile(1),c=getMobileNightSkyProfile(2);
 assert.ok(a.stars>b.stars&&b.stars>c.stars);
 assert.ok(a.size>b.size&&b.size>c.size);
});
test('desktop night sky retains its original star count',()=>{
 assert.equal(getNightSkyStarCount({mobile:false,desktopCount:220}),220);
});
test('mobile star count clamps quality tier',()=>{
 assert.equal(getNightSkyStarCount({mobile:true,qualityTier:99}),110);
 assert.equal(getNightSkyStarCount({mobile:true,qualityTier:-1}),220);
});
