import test from 'node:test';
import assert from 'node:assert/strict';
import {createMobilePerformanceState,stepMobilePerformanceBudget,mobileShadowMapSize} from '../src/mobilePerformance.js';

test('mobile resolution scales down after sustained slow frames',()=>{
 const state=createMobilePerformanceState({basePixelRatio:1.25,mobile:true});
 for(let i=0;i<150;i++)stepMobilePerformanceBudget(state,1/30);
 assert.ok(state.scale<1&&state.scale>=.72);
 assert.ok(state.basePixelRatio*state.scale<1.25);
});
test('mobile resolution recovers gradually when frame times improve',()=>{
 const state=createMobilePerformanceState({basePixelRatio:1.25,mobile:true});
 for(let i=0;i<180;i++)stepMobilePerformanceBudget(state,1/30);
 const reduced=state.scale;
 for(let i=0;i<900;i++)stepMobilePerformanceBudget(state,1/120);
 assert.ok(state.scale>reduced&&state.scale<=1);
});
test('desktop budget remains unchanged and invalid deltas are ignored',()=>{
 const state=createMobilePerformanceState({basePixelRatio:1.5,mobile:false});
 for(let i=0;i<200;i++)stepMobilePerformanceBudget(state,.05);
 assert.equal(state.scale,1);
 const mobile=createMobilePerformanceState({mobile:true});
 stepMobilePerformanceBudget(mobile,NaN);
 assert.equal(mobile.sampleFrames,0);
});

test('mobile quality tiers reduce shadow resolution during severe sustained frame pressure',()=>{
 const state=createMobilePerformanceState({basePixelRatio:1.25,mobile:true});
 for(let i=0;i<180;i++)stepMobilePerformanceBudget(state,1/30);
 assert.equal(state.qualityTier,2);assert.equal(mobileShadowMapSize(state.qualityTier),512);assert.ok(state.scale<1);
});
test('mobile quality tiers recover progressively after frame pacing improves',()=>{
 const state=createMobilePerformanceState({mobile:true});
 for(let i=0;i<180;i++)stepMobilePerformanceBudget(state,1/30);
 assert.equal(state.qualityTier,2);
 for(let i=0;i<2400;i++)stepMobilePerformanceBudget(state,1/120);
 assert.equal(state.qualityTier,0);assert.equal(mobileShadowMapSize(state.qualityTier),1024);
});
test('quality tier boundaries retain a balanced middle tier and valid shadow sizes',()=>{
 const state=createMobilePerformanceState({mobile:true});
 for(let i=0;i<180;i++)stepMobilePerformanceBudget(state,.02);
 assert.equal(state.qualityTier,1);assert.equal(mobileShadowMapSize(1),768);assert.equal(mobileShadowMapSize(0),1024);
});
