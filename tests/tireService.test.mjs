import test from 'node:test';
import assert from 'node:assert/strict';
import {rotateTireWearState,replaceTireWearState} from '../src/tireService.js';
test('front-to-rear rotation swaps wear and thermal state on matching sides',()=>{
 const result=rotateTireWearState({condition:[.7,.9,.6,.8],temperature:[80,60,90,70]});
 assert.deepEqual(result.condition,[.9,.7,.8,.6]);assert.deepEqual(result.temperature,[60,80,70,90]);
});
test('front axle replacement renews only the front pair',()=>{
 const result=replaceTireWearState({condition:[.6,.4,.8,.5],temperature:[70,80,65,75]},'front');
 assert.deepEqual(result.condition,[.6,1,.8,1]);assert.deepEqual(result.temperature,[70,22,65,22]);
});
test('rear axle and full-set replacement restore condition and ambient temperature',()=>{
 const state={condition:[.5,.6,.7,.8],temperature:[90,80,70,60]};
 assert.deepEqual(replaceTireWearState(state,'rear').condition,[1,.6,1,.8]);
 assert.deepEqual(replaceTireWearState(state,'all').condition,[1,1,1,1]);
});
test('invalid service selection leaves tyre state unchanged',()=>{
 const state={condition:[.5,.6,.7,.8],temperature:[90,80,70,60]};
 assert.deepEqual(replaceTireWearState(state,'left').condition,state.condition);
});
test('rotation sanitizes missing and out-of-range tyre telemetry',()=>{
 const result=rotateTireWearState({condition:[NaN,1.5],temperature:[Infinity,5]});
 assert.deepEqual(result.condition,[1,1,1,1]);assert.deepEqual(result.temperature,[15,22,22,22]);
});
