import test from 'node:test';
import assert from 'node:assert/strict';
import {adaptiveTransmissionShiftThresholds} from '../src/transmissionShiftStrategy.js';

test('normal transmission temperature retains configured shift points',()=>{
 const s=adaptiveTransmissionShiftThresholds(.4);
 assert.equal(s.upshiftRpm,6250);
 assert.equal(s.downshiftRpm,2250);
 assert.equal(s.active,false);
});
test('thermal stress schedules earlier upshifts and delays downshifts',()=>{
 const normal=adaptiveTransmissionShiftThresholds(.68);
 const hot=adaptiveTransmissionShiftThresholds(.88);
 assert.ok(hot.upshiftRpm<normal.upshiftRpm);
 assert.ok(hot.downshiftRpm<normal.downshiftRpm);
 assert.equal(hot.severity,1);
});
test('shift points remain ordered and finite with invalid inputs',()=>{
 const s=adaptiveTransmissionShiftThresholds(Infinity,{upshiftRpm:NaN,downshiftRpm:NaN,upshiftReduction:NaN});
 assert.ok(Number.isFinite(s.upshiftRpm)&&Number.isFinite(s.downshiftRpm));
 assert.ok(s.downshiftRpm<s.upshiftRpm);
});
test('thermal shift adaptation is gradual between thresholds',()=>{
 const a=adaptiveTransmissionShiftThresholds(.72),b=adaptiveTransmissionShiftThresholds(.8),c=adaptiveTransmissionShiftThresholds(.86);
 assert.ok(a.severity<b.severity&&b.severity<c.severity);
 assert.ok(a.upshiftRpm>b.upshiftRpm&&b.upshiftRpm>c.upshiftRpm);
});
