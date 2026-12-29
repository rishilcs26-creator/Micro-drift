import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleSuspensionAlignment} from '../src/suspensionAlignment.js';

test('alignment response remains finite and bounded for malformed settings',()=>{
 const r=sampleSuspensionAlignment({camber:NaN,toe:Infinity,dynamicCamber:NaN,speed:NaN});
 for(const v of Object.values(r))assert.ok(Number.isFinite(v));
 assert.ok(r.gripFactor>=.78&&r.gripFactor<=1.035);
});
test('moderate negative camber improves cornering contact over excessive positive camber',()=>{
 const tuned=sampleSuspensionAlignment({camber:-1.5,corneringLoad:.8,slipAngle:.4,speed:20});
 const poor=sampleSuspensionAlignment({camber:2.5,corneringLoad:.8,slipAngle:.4,speed:20});
 assert.ok(tuned.gripFactor>poor.gripFactor);
});
test('toe scrub increases with speed while alignment response remains bounded',()=>{
 const slow=sampleSuspensionAlignment({camber:-1,toe:.8,speed:2});
 const fast=sampleSuspensionAlignment({camber:-1,toe:.8,speed:40});
 assert.ok(fast.gripFactor<slow.gripFactor);
});
test('dynamic body roll changes individual wheel camber response',()=>{
 const left=sampleSuspensionAlignment({camber:-1,dynamicCamber:-1.2,corneringLoad:1});
 const right=sampleSuspensionAlignment({camber:-1,dynamicCamber:1.2,corneringLoad:1});
 assert.notEqual(left.effectiveCamber,right.effectiveCamber);
});
