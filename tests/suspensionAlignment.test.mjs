import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleSuspensionAlignment} from '../src/suspensionAlignment.js';
test('alignment response remains finite and bounded for malformed settings',()=>{const r=sampleSuspensionAlignment({camber:NaN,toe:Infinity,dynamicCamber:NaN,speed:NaN});for(const v of Object.values(r))assert.ok(Number.isFinite(v));assert.ok(r.gripFactor>=.78&&r.gripFactor<=1.035);});
test('negative camber improves cornering contact over excessive positive camber',()=>{const a=sampleSuspensionAlignment({camber:-1.5,corneringLoad:.8,slipAngle:.4,speed:20}),b=sampleSuspensionAlignment({camber:2.5,corneringLoad:.8,slipAngle:.4,speed:20});assert.ok(a.gripFactor>b.gripFactor);});
test('toe scrub increases with speed',()=>{const a=sampleSuspensionAlignment({camber:-1,toe:.8,speed:2}),b=sampleSuspensionAlignment({camber:-1,toe:.8,speed:40});assert.ok(b.gripFactor<a.gripFactor);});
test('dynamic body roll changes individual wheel camber response',()=>{const a=sampleSuspensionAlignment({camber:-1,dynamicCamber:-1.2,corneringLoad:1}),b=sampleSuspensionAlignment({camber:-1,dynamicCamber:1.2,corneringLoad:1});assert.notEqual(a.effectiveCamber,b.effectiveCamber);});
