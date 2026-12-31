import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrameScheduler } from '../src/runtimeFrameScheduler.js';

function fakeLoop(){
  const callbacks=[],deltas=[],frames=[];
  const scheduler=createFrameScheduler({
    requestFrame:callback=>callbacks.push(callback),
    getDelta:()=>deltas.shift(),
    onFrame:(dt,raw)=>frames.push({dt,raw})
  });
  return {scheduler,callbacks,deltas,frames};
}

test('frame scheduler starts once and clamps long frame deltas',()=>{
  const loop=fakeLoop();
  assert.equal(loop.scheduler.start(),true);
  assert.equal(loop.scheduler.start(),false);
  assert.equal(loop.callbacks.length,1);
  loop.deltas.push(.016,.42);
  loop.callbacks.shift()();
  loop.callbacks.shift()();
  assert.deepEqual(loop.frames,[{dt:.016,raw:.016},{dt:.05,raw:.42}]);
  assert.deepEqual(loop.scheduler.getSnapshot(),{running:true,frameCount:2,lastRawDelta:.42,lastDelta:.05});
});

test('stopped scheduler does not execute queued frames or reschedule',()=>{
  const loop=fakeLoop();
  loop.scheduler.start();
  const queued=loop.callbacks.shift();
  assert.equal(loop.scheduler.stop(),true);
  assert.equal(loop.scheduler.stop(),false);
  queued();
  assert.equal(loop.frames.length,0);
  assert.equal(loop.callbacks.length,0);
  assert.deepEqual(loop.scheduler.getSnapshot(),{running:false,frameCount:0,lastRawDelta:0,lastDelta:0});
});

test('invalid delta is ignored without invoking the game frame callback',()=>{
  const loop=fakeLoop();
  loop.scheduler.start();
  loop.deltas.push(NaN,-1);
  loop.callbacks.shift()();
  loop.callbacks.shift()();
  assert.equal(loop.frames.length,0);
  assert.equal(loop.scheduler.getSnapshot().frameCount,0);
});

test('scheduler validates required callbacks and delta cap',()=>{
  assert.throws(()=>createFrameScheduler({}),/requires requestFrame/);
  assert.throws(()=>createFrameScheduler({requestFrame(){},getDelta(){},onFrame(){},maxDelta:0}),/maxDelta/);
});

test('restart invalidates a stale callback from the previous generation',()=>{
  const loop=fakeLoop();
  loop.scheduler.start();
  const stale=loop.callbacks.shift();
  loop.scheduler.stop();
  loop.scheduler.start();
  const current=loop.callbacks.shift();
  loop.deltas.push(.02);
  stale();
  assert.equal(loop.callbacks.length,0);
  current();
  assert.equal(loop.frames.length,1);
  assert.equal(loop.frames[0].dt,.02);
});
