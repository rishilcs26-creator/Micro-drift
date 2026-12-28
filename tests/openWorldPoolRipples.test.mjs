import test from 'node:test';
import assert from 'node:assert/strict';
import { createMountainPoolRippleConfig } from '../src/openWorldPoolRipples.js';

test('uses restrained default ripple settings',()=>{const c=createMountainPoolRippleConfig();assert.deepEqual(c,{speed:1.05,intensity:.11,scale:.34});assert.ok(Object.isFrozen(c));});
test('accepts valid tuned ripple settings',()=>{assert.deepEqual(createMountainPoolRippleConfig({speed:2,intensity:.2,scale:.5}),{speed:2,intensity:.2,scale:.5});});
test('rejects unsafe speeds and intensities',()=>{for(const speed of [NaN,.01,3.1])assert.throws(()=>createMountainPoolRippleConfig({speed}));for(const intensity of [-.01,.26,Infinity])assert.throws(()=>createMountainPoolRippleConfig({intensity}));});
test('rejects invalid spatial scales',()=>{for(const scale of [0,.07,.81,NaN])assert.throws(()=>createMountainPoolRippleConfig({scale}));});
