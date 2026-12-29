import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleAdaptiveSteering} from '../src/steeringDynamics.js';

test('low speed preserves full steering authority',()=>{
 const result=sampleAdaptiveSteering(1,0,0);
 assert.equal(result.speedScale,1);
 assert.ok(result.angle>.5);
});
test('steering authority progressively decreases with speed',()=>{
 const low=sampleAdaptiveSteering(1,12,0);
 const high=sampleAdaptiveSteering(1,48,0);
 assert.ok(low.speedScale>high.speedScale);
 assert.ok(high.speedScale>=.3);
});
test('countersteering receives bounded authority during a drift',()=>{
 const counter=sampleAdaptiveSteering(-.8,20,.45,{drifting:true});
 const sameDirection=sampleAdaptiveSteering(.8,20,.45,{drifting:true});
 assert.equal(counter.isCountersteering,true);
 assert.ok(counter.countersteerAssist>1);
 assert.equal(sameDirection.countersteerAssist,1);
 assert.ok(counter.countersteerAssist<=1.18);
});
test('assist is disabled outside drift and invalid inputs remain finite',()=>{
 const normal=sampleAdaptiveSteering(-1,20,.5);
 const invalid=sampleAdaptiveSteering(NaN,Infinity,NaN);
 assert.equal(normal.countersteerAssist,1);
 assert.ok(Number.isFinite(invalid.angle));
 assert.ok(Number.isFinite(invalid.speedScale));
});

test('high-speed drifting preserves more steering authority than normal driving',()=>{
 const normal=sampleAdaptiveSteering(1,48,.35,{drifting:false});
 const drift=sampleAdaptiveSteering(1,48,.35,{drifting:true});
 assert.ok(drift.speedScale>normal.speedScale);
 assert.ok(drift.angle>normal.angle);
});
