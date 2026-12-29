import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartupDiagnostics} from '../src/startupDiagnostics.js';

test('startup diagnostics distinguish no launch attempt from a pending launch',()=>{
 let now=100;const diagnostics=createStartupDiagnostics(()=>now);
 assert.equal(diagnostics.snapshot().lastResult,'not-attempted');
 now=125;diagnostics.attempt();
 assert.deepEqual(diagnostics.snapshot(),{attempts:1,lastAttemptAt:125,lastResult:'starting',lastError:null,lastErrorStack:null,stage:'boot',events:[]});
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

test('menu launch path records ordered stages with a bounded event history',()=>{
 let now=10;const diagnostics=createStartupDiagnostics(()=>now);
 diagnostics.record('enter-world-clicked');now=20;diagnostics.record('map-selection-shown');now=30;diagnostics.record('game-mode-selected',{gameMode:'openWorld'});
 const snapshot=diagnostics.snapshot();
 assert.equal(snapshot.stage,'game-mode-selected');
 assert.deepEqual(snapshot.events.map(event=>event.stage),['enter-world-clicked','map-selection-shown','game-mode-selected']);
 assert.equal(snapshot.events[2].gameMode,'openWorld');
 for(let i=0;i<10;i++){now++;diagnostics.record('step-'+i);}
 assert.equal(diagnostics.snapshot().events.length,8);
 assert.equal(diagnostics.snapshot().events[0].stage,'step-2');
});

import {createSessionDiagnostics} from '../src/sessionDiagnostics.js';
test('session diagnostics retain the last twelve transitions and caller context',()=>{
 let now=10;const trace=createSessionDiagnostics(()=>now,12);
 trace.record(true,'launch','Error\\n at startGame (main.js:1)');now=20;trace.record(false,'menu','Error\\n at menuBtn (main.js:2)');
 assert.deepEqual(trace.snapshot().map(item=>[item.started,item.reason,item.at]),[[true,'launch',10],[false,'menu',20]]);
 assert.match(trace.snapshot()[1].caller,/menuBtn/);
 for(let i=0;i<14;i++){now++;trace.record(i%2===0,'transition-'+i);}
 assert.equal(trace.snapshot().length,12);
 assert.equal(trace.snapshot()[0].reason,'transition-2');
});
