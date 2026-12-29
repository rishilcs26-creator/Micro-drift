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
