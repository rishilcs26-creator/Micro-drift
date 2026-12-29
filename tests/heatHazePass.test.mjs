import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeHeatHazeOptions} from '../src/heatHazePass.js';
test('heat haze intensity and screen centre are safely bounded',()=>{
 assert.deepEqual(normalizeHeatHazeOptions({intensity:2,centerX:-1,centerY:3,time:4}),{intensity:.8,centerX:0,centerY:1,time:4});
});
test('invalid values fall back to neutral heat haze',()=>{
 assert.deepEqual(normalizeHeatHazeOptions({intensity:NaN,centerX:Infinity,centerY:NaN,time:NaN}),{intensity:0,centerX:.5,centerY:.5,time:0});
});
