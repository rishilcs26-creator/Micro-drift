import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleAdaptiveSuspensionDamping} from '../src/suspensionDamping.js';
test('rougher surfaces add bounded compression and rebound damping',()=>{
 const smooth=sampleAdaptiveSuspensionDamping({surface:'asphalt'});
 const rough=sampleAdaptiveSuspensionDamping({surface:'gravel'});
 assert.ok(rough.compressionScale>smooth.compressionScale);
 assert.ok(rough.reboundScale>smooth.reboundScale);
 assert.ok(rough.compressionScale<=1.65&&rough.reboundScale<=1.35);
});
test('high wheel velocity and load increase impact damping',()=>{
 const calm=sampleAdaptiveSuspensionDamping({velocity:0,load:.25});
 const impact=sampleAdaptiveSuspensionDamping({velocity:2.8,load:1.8});
 assert.ok(impact.compressionScale>calm.compressionScale);
 assert.ok(impact.reboundScale>calm.reboundScale);
});
test('landing recovery adds damping without changing its finite bounds',()=>{
 const normal=sampleAdaptiveSuspensionDamping({velocity:1,surface:'rock'});
 const landing=sampleAdaptiveSuspensionDamping({velocity:1,surface:'rock',landingRecovery:1});
 assert.ok(landing.compressionScale>normal.compressionScale);
 assert.ok(landing.reboundScale>normal.reboundScale);
});
test('invalid and unknown inputs return finite safe damping',()=>{
 const value=sampleAdaptiveSuspensionDamping({velocity:NaN,load:Infinity,surface:'unknown',landingRecovery:NaN});
 for(const n of Object.values(value))assert.ok(Number.isFinite(n));
 assert.ok(value.compressionScale>=.95&&value.compressionScale<=1.65);
 assert.ok(value.reboundScale>=.9&&value.reboundScale<=1.35);
});

import {sampleProgressiveSuspensionStops} from '../src/suspensionStops.js';
test('progressive upper stop engages smoothly only while moving into upper travel limit',()=>{
 const clear=sampleProgressiveSuspensionStops({travel:.08,velocity:.8,minTravel:.01,maxTravel:.15});
 const near=sampleProgressiveSuspensionStops({travel:.14,velocity:.8,minTravel:.01,maxTravel:.15});
 const reversing=sampleProgressiveSuspensionStops({travel:.14,velocity:-.8,minTravel:.01,maxTravel:.15});
 assert.equal(clear.upperEngagement,0);
 assert.ok(near.upperEngagement>0&&near.upperEngagement<=1);
 assert.equal(reversing.upperEngagement,0);
});
test('progressive lower stop engages only during inward rebound travel',()=>{
 const near=sampleProgressiveSuspensionStops({travel:.02,velocity:-.8,minTravel:.01,maxTravel:.15});
 const away=sampleProgressiveSuspensionStops({travel:.02,velocity:.8,minTravel:.01,maxTravel:.15});
 assert.ok(near.lowerEngagement>0&&near.lowerEngagement<=1);
 assert.equal(away.lowerEngagement,0);
});
test('end-stop engagement is finite, bounded and configurable',()=>{
 const value=sampleProgressiveSuspensionStops({travel:NaN,velocity:Infinity,minTravel:NaN,maxTravel:NaN,zoneFraction:9,compressionStrength:99,reboundStrength:-4});
 for(const n of Object.values(value))assert.ok(Number.isFinite(n));
 assert.ok(value.upperEngagement>=0&&value.upperEngagement<=1);
 assert.ok(value.lowerEngagement>=0&&value.lowerEngagement<=1);
 assert.equal(value.compressionStrength,12);
 assert.equal(value.reboundStrength,0);
});
