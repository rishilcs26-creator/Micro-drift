import test from 'node:test';
import assert from 'node:assert/strict';
import {createMobilePerformanceState,stepMobilePerformanceBudget} from '../src/mobilePerformance.js';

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
