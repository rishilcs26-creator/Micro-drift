import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleSuspensionGeometry} from '../src/suspensionGeometry.js';

test('front and rear ride heights remain independently configurable',()=>{
 const f=sampleSuspensionGeometry({front:true,frontRideHeight:.03,rearRideHeight:-.02});
 const r=sampleSuspensionGeometry({front:false,frontRideHeight:.03,rearRideHeight:-.02});
 assert.equal(f.configuredRideHeight,.03);assert.equal(r.configuredRideHeight,-.02);
});
test('soft terrain raises ride height for additional clearance',()=>{
 const road=sampleSuspensionGeometry({surface:'asphalt',speed:0});
 const sand=sampleSuspensionGeometry({surface:'sand',speed:0});
 assert.ok(sand.rideHeightOffset>road.rideHeightOffset);
 assert.ok(sand.terrainClearanceFactor>road.terrainClearanceFactor);
});
test('high speed lowers road stance progressively but not off road stance',()=>{
 const slow=sampleSuspensionGeometry({surface:'asphalt',speed:2});
 const fast=sampleSuspensionGeometry({surface:'asphalt',speed:38});
 const dirt=sampleSuspensionGeometry({surface:'dirt',speed:38});
 assert.ok(fast.rideHeightOffset<slow.rideHeightOffset);
 assert.ok(dirt.rideHeightOffset>fast.rideHeightOffset);
});
test('airborne geometry suppresses active road lowering and terrain lift',()=>{
 const a=sampleSuspensionGeometry({surface:'sand',speed:38,airborne:true});
 assert.equal(a.roadLowering,0);assert.equal(a.terrainLift,0);
});
test('malformed values remain finite and bounded',()=>{
 const r=sampleSuspensionGeometry({speed:NaN,frontRideHeight:Infinity,offRoadLift:NaN});
 for(const v of Object.values(r))assert.ok(Number.isFinite(v));
 assert.ok(r.rideHeightOffset>=-.045&&r.rideHeightOffset<=.065);
});
