import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartupDiagnostics} from '../src/startupDiagnostics.js';

test('startup diagnostics distinguish no launch attempt from a pending launch',()=>{
 let now=100;const diagnostics=createStartupDiagnostics(()=>now);
 assert.equal(diagnostics.snapshot().lastResult,'not-attempted');
 now=125;diagnostics.attempt();
 assert.deepEqual(diagnostics.snapshot(),{attempts:1,lastAttemptAt:125,lastResult:'starting',lastError:null,lastErrorStack:null});
});

test('startup diagnostics record a successful launch',()=>{
 const diagnostics=createStartupDiagnostics(()=>200);
 diagnostics.attempt();diagnostics.success();
 assert.equal(diagnostics.snapshot().lastResult,'started');
 assert.equal(diagnostics.snapshot().lastError,null);
});

test('startup diagnostics preserve the launch failure message and stack',()=>{
 const diagnostics=createStartupDiagnostics(()=>300);
 diagnostics.attempt();diagnostics.failure(new Error('world not ready'));
 const snapshot=diagnostics.snapshot();
 assert.equal(snapshot.lastResult,'failed');
 assert.equal(snapshot.lastError,'world not ready');
 assert.match(snapshot.lastErrorStack,/world not ready/);
});
