import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleRoadImpactResponse} from '../src/roadImpactSuspension.js';

test('road bump produces bounded compression impulse and damping',()=>{
 const r=sampleRoadImpactResponse({compressionDelta:.035,dt:1/60,surface:'asphalt',speed:18});
 assert.ok(r.velocityImpulse>0);assert.ok(r.impact>0);assert.ok(r.dampingMultiplier>1);
 assert.ok(Math.abs(r.velocityImpulse)<=1.15);
});
test('pothole drop produces rebound response with controlled damping',()=>{
 const r=sampleRoadImpactResponse({compressionDelta:-.04,dt:1/60,surface:'concrete',speed:22});
 assert.ok(r.velocityImpulse<0);assert.ok(r.rebound>0);assert.equal(r.compression,0);
 assert.ok(r.dampingMultiplier>1);
});
test('soft ground absorbs impacts more gently than hard rock',()=>{
 const soft=sampleRoadImpactResponse({compressionDelta:.03,surface:'sand',speed:20});
 const hard=sampleRoadImpactResponse({compressionDelta:.03,surface:'rock',speed:20});
 assert.ok(hard.impact>soft.impact);
 assert.ok(hard.dampingMultiplier>soft.dampingMultiplier);
});
test('larger and faster impacts receive stronger response within bounds',()=>{
 const mild=sampleRoadImpactResponse({compressionDelta:.008,speed:5});
 const severe=sampleRoadImpactResponse({compressionDelta:.06,speed:35});
 assert.ok(severe.impact>mild.impact);
 assert.ok(severe.dampingMultiplier>=mild.dampingMultiplier);
});
test('invalid samples remain finite and bounded',()=>{
 const r=sampleRoadImpactResponse({compressionDelta:NaN,dt:0,velocity:Infinity,normalY:NaN,speed:NaN,surface:'unknown'});
 for(const v of Object.values(r))assert.ok(Number.isFinite(v));
 assert.ok(r.impact>=0&&r.impact<=1);
 assert.ok(r.dampingMultiplier>=1&&r.dampingMultiplier<=1.9);
});
