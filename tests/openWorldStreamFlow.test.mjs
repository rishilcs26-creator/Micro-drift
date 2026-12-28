import test from 'node:test';
import assert from 'node:assert/strict';
import { createMountainStreamFlowConfig } from '../src/openWorldStreamFlow.js';

test('uses restrained default stream current settings',()=>{const c=createMountainStreamFlowConfig();assert.deepEqual(c,{speed:1.2,intensity:.12,scale:.42});assert.ok(Object.isFrozen(c));});
test('accepts valid tuned stream current settings',()=>{assert.deepEqual(createMountainStreamFlowConfig({speed:2,intensity:.2,scale:.5}),{speed:2,intensity:.2,scale:.5});});
test('rejects unsafe speed and intensity',()=>{for(const speed of [NaN,.01,3.6])assert.throws(()=>createMountainStreamFlowConfig({speed}));for(const intensity of [-.01,.25,Infinity])assert.throws(()=>createMountainStreamFlowConfig({intensity}));});
test('rejects invalid spatial scales',()=>{for(const scale of [0,.07,.91,NaN])assert.throws(()=>createMountainStreamFlowConfig({scale}));});
