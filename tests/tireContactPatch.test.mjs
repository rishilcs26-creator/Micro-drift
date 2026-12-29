import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleTireContactPatch} from '../src/tireContactPatch.js';

test('contact patch expands under wheel load and contracts with inflation',()=>{
 const baseline=sampleTireContactPatch({load:.25,pressure:26});
 const heavy=sampleTireContactPatch({load:.5,pressure:26});
 const firm=sampleTireContactPatch({load:.25,pressure:36});
 assert.ok(heavy.area>baseline.area);assert.ok(firm.area<baseline.area);
 assert.ok(baseline.length>0&&baseline.width>0);
});
test('surface compliance changes patch conformity without unbounded grip',()=>{
 const asphalt=sampleTireContactPatch({surface:'asphalt'});
 const gravel=sampleTireContactPatch({surface:'gravel'});
 assert.ok(gravel.surfaceCompliance>asphalt.surfaceCompliance);
 assert.ok(gravel.gripFactor>=.88&&gravel.gripFactor<=1.075);
});
test('rough contact angle and suspension bounce reduce contact quality',()=>{
 const stable=sampleTireContactPatch({normalY:1,suspensionVelocity:0});
 const uneven=sampleTireContactPatch({normalY:.72,suspensionVelocity:2.4});
 assert.ok(uneven.contactQuality<stable.contactQuality);
 assert.ok(uneven.gripFactor<stable.gripFactor);
});
test('airborne tyres have no ground footprint and bounded grip contribution',()=>{
 const patch=sampleTireContactPatch({load:.06,airborne:true});
 assert.equal(patch.area,0);assert.equal(patch.width,0);assert.equal(patch.length,0);
 assert.equal(patch.contactQuality,0);assert.equal(patch.gripFactor,.72);
});
test('malformed contact inputs recover to finite bounded outputs',()=>{
 const patch=sampleTireContactPatch({load:NaN,pressure:Infinity,normalY:NaN,suspensionVelocity:Infinity});
 for(const value of Object.values(patch))assert.ok(Number.isFinite(value));
 assert.ok(patch.gripFactor>=.88&&patch.gripFactor<=1.075);
});
