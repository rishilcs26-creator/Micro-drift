import test from 'node:test';
import assert from 'node:assert/strict';
import {stepTireThermalGrip} from '../src/tireThermalGrip.js';
test('tyre thermal grip approaches the temperature target progressively',()=>{
 const cold=stepTireThermalGrip(1,22,.016);
 assert.ok(cold<1&&cold>.9);
 const hot=stepTireThermalGrip(.9,88,.016,{compound:'street'});
 assert.ok(hot>.9&&hot<=1.08);
});
test('thermal grip uses faster loss than recovery and remains bounded',()=>{
 const loss=stepTireThermalGrip(1.04,160,.1);
 const recovery=stepTireThermalGrip(.8,76,.1);
 assert.ok(1.04-loss>recovery-.8);
 assert.ok(loss>=.65&&recovery<=1.08);
});
test('invalid timestep holds finite grip and invalid state is sanitized',()=>{
 assert.equal(stepTireThermalGrip(.94,90,0),.94);
 assert.ok(Number.isFinite(stepTireThermalGrip(NaN,NaN,.02)));
});
