import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldVisibilitySweepGate} from '../src/openWorldVisibilitySweepGate.js';

test('visibility sweep gate coalesces stationary full sweeps until interval expires',()=>{
 const gate=createOpenWorldVisibilitySweepGate({minMovement:12,minIntervalMs:120});
 assert.equal(gate.shouldRun(0,0,100,0),true);
 gate.markComplete(0,0,100);
 assert.equal(gate.shouldRun(0,0,219,0),false);
 assert.equal(gate.shouldRun(0,0,220,0),true);
});

test('visibility sweep gate reopens after meaningful player movement',()=>{
 const gate=createOpenWorldVisibilitySweepGate({minMovement:12,minIntervalMs:120});
 gate.markComplete(10,10,100);
 assert.equal(gate.shouldRun(21,10,110,0),false);
 assert.equal(gate.shouldRun(22,10,110,0),true);
 assert.equal(gate.shouldRun(10,23,110,0),true);
});

test('visibility sweep gate never stalls an unfinished round-robin pass',()=>{
 const gate=createOpenWorldVisibilitySweepGate({minMovement:1000,minIntervalMs:10000});
 gate.markComplete(0,0,100);
 assert.equal(gate.shouldRun(0,0,101,17),true);
});

test('visibility sweep gate reset forces a fresh sweep and validates inputs',()=>{
 const gate=createOpenWorldVisibilitySweepGate();
 gate.markComplete(0,0,100);
 assert.equal(gate.shouldRun(0,0,101,0),false);
 gate.reset();
 assert.equal(gate.shouldRun(0,0,101,0),true);
 assert.throws(()=>gate.shouldRun(NaN,0,100,0),TypeError);
 assert.throws(()=>createOpenWorldVisibilitySweepGate({minMovement:-1}),RangeError);
});
