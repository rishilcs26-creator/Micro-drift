import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileRoadSurfaceProfile,applyMobileRoadSurfaceProfile} from '../src/mobileRoadSurfaceQuality.js';

test('mobile road tiers reduce active ripple events and procedural detail',()=>{
 const a=getMobileRoadSurfaceProfile(0),b=getMobileRoadSurfaceProfile(1),c=getMobileRoadSurfaceProfile(2);
 assert.ok(a.rippleCount>b.rippleCount&&b.rippleCount>c.rippleCount);
 assert.ok(a.detailScale>b.detailScale&&b.detailScale>c.detailScale);
});
test('mobile road profile updates shader uniforms without replacing material maps',()=>{
 const uniforms={uRoadRippleCount:{value:8},uRoadDetailScale:{value:1},uRoadPuddleContrast:{value:.8}};
 assert.equal(applyMobileRoadSurfaceProfile(uniforms,2),true);
 assert.equal(uniforms.uRoadRippleCount.value,2);
 assert.equal(uniforms.uRoadDetailScale.value,.52);
 assert.equal(uniforms.uRoadPuddleContrast.value,.78);
});
test('missing road uniforms are safe and invalid tiers clamp to supported quality',()=>{
 assert.equal(applyMobileRoadSurfaceProfile(null,0),false);
 assert.equal(getMobileRoadSurfaceProfile(99),getMobileRoadSurfaceProfile(2));
});
