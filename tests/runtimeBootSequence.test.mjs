import test from 'node:test';
import assert from 'node:assert/strict';
import { runRuntimeBootSequence } from '../src/runtimeBootSequence.js';

test('boot stages execute sequentially and report ready in order', async () => {
  const calls=[],events=[];
  const result=await runRuntimeBootSequence([
    {name:'world',critical:true,run:async()=>{calls.push('world');return 7;}},
    {name:'ui',run:()=>{calls.push('ui');return 9;}}
  ],{onStage:stage=>events.push(stage.name+':'+stage.status)});
  assert.deepEqual(calls,['world','ui']);
  assert.equal(result.ok,true);
  assert.deepEqual(result.results.map(stage=>[stage.name,stage.status]),[['world','ready'],['ui','ready']]);
  assert.deepEqual(events,['world:running','world:ready','ui:running','ui:ready']);
});

test('optional stage failure is isolated and later stages still run',async()=>{
  const calls=[];
  const result=await runRuntimeBootSequence([
    {name:'world',critical:true,run:()=>calls.push('world')},
    {name:'garage',run:()=>{calls.push('garage');throw new Error('garage unavailable');}},
    {name:'frame',run:()=>calls.push('frame')}
  ]);
  assert.equal(result.ok,true);
  assert.equal(result.failedStage,'garage');
  assert.deepEqual(calls,['world','garage','frame']);
  assert.deepEqual(result.results.map(stage=>stage.status),['ready','failed','ready']);
});

test('critical failure stops boot and marks remaining stages skipped',async()=>{
  const calls=[],failures=[];
  const result=await runRuntimeBootSequence([
    {name:'world',critical:true,run:()=>{calls.push('world');throw new Error('world failed');}},
    {name:'frame',run:()=>calls.push('frame')}
  ],{onFailure:(stage,error)=>failures.push([stage.name,error.message])});
  assert.equal(result.ok,false);
  assert.equal(result.failedStage,'world');
  assert.deepEqual(calls,['world']);
  assert.deepEqual(failures,[['world','world failed']]);
  assert.deepEqual(result.results.map(stage=>stage.status),['failed','skipped']);
});

test('failure reporter cannot mask the original critical failure',async()=>{
  const result=await runRuntimeBootSequence([
    {name:'world',critical:true,run:()=>{throw new Error('primary');}}
  ],{onFailure:()=>{throw new Error('secondary');}});
  assert.equal(result.ok,false);
  assert.equal(result.failedStage,'world');
});

test('invalid stage contracts are rejected',async()=>{
  await assert.rejects(()=>runRuntimeBootSequence([{name:'broken'}]),/Invalid boot stage/);
});
