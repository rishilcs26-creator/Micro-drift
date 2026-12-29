import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileFoliageQualityProfile,scaleMobileFoliageMotion,scaleMobileLeafTransmission} from '../src/mobileFoliageQuality.js';

test('mobile foliage tiers progressively scale wind and leaf transmission',()=>{
 const a=getMobileFoliageQualityProfile(0),b=getMobileFoliageQualityProfile(1),c=getMobileFoliageQualityProfile(2);
 assert.ok(a.windScale>b.windScale&&b.windScale>c.windScale);
 assert.ok(a.transmissionScale>b.transmissionScale&&b.transmissionScale>c.transmissionScale);
});
test('mobile foliage motion scales both wind axes and sway consistently',()=>{
 const motion=scaleMobileFoliageMotion({windX:2,windZ:-1,sway:.5,qualityTier:2});
 assert.equal(motion.windX,2*.64);
 assert.equal(motion.windZ,-.64);
 assert.equal(motion.sway,.32);
});
test('mobile leaf transmission remains bounded and adapts to sun and tier',()=>{
 const high=scaleMobileLeafTransmission(.5,1,0);
 const low=scaleMobileLeafTransmission(.5,1,2);
 assert.ok(high>low&&low>=0&&high<=1.25);
});
