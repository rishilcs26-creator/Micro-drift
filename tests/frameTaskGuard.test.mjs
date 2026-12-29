import test from 'node:test';
import assert from 'node:assert/strict';
import {runNonCriticalFrameTask} from '../src/frameTaskGuard.js';

test('runs a non-critical frame task normally',()=>{
 let value=0;
 assert.equal(runNonCriticalFrameTask(()=>{value=7;}),true);
 assert.equal(value,7);
});

test('contains a visual subsystem exception and reports it',()=>{
 const error=new Error('weather failed');
 let reported=null;
 const ok=runNonCriticalFrameTask(()=>{throw error;},caught=>{reported=caught;});
 assert.equal(ok,false);
 assert.equal(reported,error);
});

test('invalid optional task is a safe no-op',()=>{
 assert.equal(runNonCriticalFrameTask(null),false);
});
