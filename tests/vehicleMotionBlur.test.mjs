import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeVehicleMotionBlur} from '../src/vehicleMotionBlur.js';
test('vehicle blur intensity and centre are bounded',()=>{
 assert.deepEqual(normalizeVehicleMotionBlur({intensity:2,centerX:-1,centerY:3}),{intensity:.78,centerX:0,centerY:1,velocityX:0,velocityY:0});
});
test('screen-space velocity is capped to avoid excessive smearing',()=>{
 const p=normalizeVehicleMotionBlur({velocityX:.2,velocityY:.2});
 assert.ok(Math.hypot(p.velocityX,p.velocityY)<=.01800001);
});
test('invalid inputs resolve to a neutral effect',()=>{
 assert.deepEqual(normalizeVehicleMotionBlur({intensity:NaN,centerX:Infinity,velocityX:NaN}),{intensity:0,centerX:.5,centerY:.5,velocityX:0,velocityY:0});
});
