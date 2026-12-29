import test from 'node:test';
import assert from 'node:assert/strict';
import {transmissionTorqueProtection} from '../src/transmissionProtection.js';

test('cool transmission preserves full engine torque',()=>{
 const state=transmissionTorqueProtection(.5);
 assert.equal(state.torqueFactor,1);
 assert.equal(state.active,false);
});
test('torque protection progressively reduces output as transmission overheats',()=>{
 const cool=transmissionTorqueProtection(.72),warm=transmissionTorqueProtection(.77),hot=transmissionTorqueProtection(.9);
 assert.ok(cool.torqueFactor>warm.torqueFactor);
 assert.ok(warm.torqueFactor>hot.torqueFactor);
 assert.equal(hot.torqueFactor,.55);
 assert.equal(hot.active,true);
});
test('protection is bounded and robust to invalid telemetry',()=>{
 assert.equal(transmissionTorqueProtection(NaN).torqueFactor,1);
 assert.ok(transmissionTorqueProtection(100).torqueFactor>=.25);
 assert.ok(transmissionTorqueProtection(-100).torqueFactor<=1);
});
test('calibration parameters are safely clamped',()=>{
 const state=transmissionTorqueProtection(.95,{start:2,limit:-1,minimumTorque:-5});
 assert.ok(state.torqueFactor>=.25&&state.torqueFactor<=1);
 assert.ok(Number.isFinite(state.severity));
});
