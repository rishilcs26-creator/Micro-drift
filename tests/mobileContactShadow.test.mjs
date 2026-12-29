import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileContactShadowProfile,sampleMobileContactShadow} from '../src/mobileContactShadow.js';

test('mobile grounding shadow quality tiers reduce size and opacity',()=>{
 const a=getMobileContactShadowProfile(0),b=getMobileContactShadowProfile(1),c=getMobileContactShadowProfile(2);
 assert.ok(a.width>b.width&&b.width>c.width);
 assert.ok(a.opacity>b.opacity&&b.opacity>c.opacity);
});
test('airborne vehicles lose ground contact shadow strength',()=>{
 const grounded=sampleMobileContactShadow({height:0,airborne:false});
 const lifted=sampleMobileContactShadow({height:.7,airborne:false});
 const airborne=sampleMobileContactShadow({airborne:true});
 assert.ok(grounded.opacity>lifted.opacity);
 assert.equal(airborne.visible,false);
});
test('suspension travel gently reduces shadow opacity',()=>{
 const settled=sampleMobileContactShadow({suspension:0});
 const moving=sampleMobileContactShadow({suspension:.25});
 assert.ok(settled.opacity>moving.opacity);
});
test('invalid values remain bounded and finite',()=>{
 const s=sampleMobileContactShadow({height:NaN,suspension:Infinity,qualityTier:99});
 assert.ok(Number.isFinite(s.opacity)&&s.opacity>=0&&s.opacity<=1);
 assert.ok(Number.isFinite(s.scale)&&s.scale>=1);
});
