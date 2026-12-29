import test from 'node:test';
import assert from 'node:assert/strict';
import {getDriftEmissionProfile} from '../src/driftEffects.js';
test('suppresses smoke below meaningful wheel slip',()=>{assert.equal(getDriftEmissionProfile(.19).count,0);assert.equal(getDriftEmissionProfile(0).opacity,0);});
test('scales emission count and plume size with slip',()=>{const light=getDriftEmissionProfile(.3),heavy=getDriftEmissionProfile(.9);assert.equal(light.count,1);assert.equal(heavy.count,2);assert.ok(heavy.scale>light.scale);});
test('uses surface-specific lifetime and opacity profiles',()=>{const dirt=getDriftEmissionProfile(.8,'dirt'),wet=getDriftEmissionProfile(.8,'wet');assert.ok(dirt.lifetime>wet.lifetime);assert.ok(dirt.opacity>wet.opacity);});
test('clamps extreme slip to a bounded visual profile',()=>{const profile=getDriftEmissionProfile(1e6,'gravel');assert.equal(profile.count,2);assert.ok(profile.scale<2);});
