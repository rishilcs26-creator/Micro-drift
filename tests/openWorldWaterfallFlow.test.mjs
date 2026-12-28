import test from 'node:test';
import assert from 'node:assert/strict';
import { createWaterfallFlowConfig } from '../src/openWorldWaterfallFlow.js';

test('uses restrained default flow settings',()=>{
 const config=createWaterfallFlowConfig();
 assert.equal(config.speed,1.15);assert.equal(config.intensity,.14);assert.ok(Object.isFrozen(config));
});
test('accepts tuned flow settings within safe bounds',()=>{
 assert.deepEqual(createWaterfallFlowConfig({speed:2.2,intensity:.2}),{speed:2.2,intensity:.2});
});
test('rejects non-finite and out-of-range flow speeds',()=>{
 for(const speed of [NaN,Infinity,.01,4.1])assert.throws(()=>createWaterfallFlowConfig({speed}));
});
test('rejects invalid highlight intensity',()=>{
 for(const intensity of [NaN,-.01,.36])assert.throws(()=>createWaterfallFlowConfig({intensity}));
});
