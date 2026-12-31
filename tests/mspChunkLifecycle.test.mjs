import test from 'node:test';
import assert from 'node:assert/strict';
import {createMspChunkLifecycle} from '../src/mspChunkLifecycle.js';
test('chunk loads are budgeted and deterministically ordered by priority, distance and key',()=>{
 const s=createMspChunkLifecycle({maxResidentChunks:4,loadBudget:2});
 s.requestLoad({key:'z',priority:1,distance:2});s.requestLoad({key:'b',priority:2,distance:8});s.requestLoad({key:'a',priority:2,distance:8});s.requestLoad({key:'near',priority:2,distance:1});
 const batch=s.tick();assert.deepEqual(batch.loads.map(x=>x.key),['near','a']);assert.equal(batch.queuedCount,2);assert.equal(batch.activeCount,2);
});
test('resident capacity includes in-flight loads and never exceeds its configured cap',()=>{
 const s=createMspChunkLifecycle({maxResidentChunks:1,loadBudget:8});s.requestLoad({key:'a'});s.requestLoad({key:'b'});
 const first=s.tick();assert.equal(first.loads.length,1);assert.equal(s.tick().loads.length,0);
 assert.equal(s.completeLoad('a',first.loads[0].token,{mesh:true}),true);assert.equal(s.snapshot().residentCount,1);
});
test('stale or cancelled asynchronous load completions are rejected',()=>{
 const s=createMspChunkLifecycle();s.requestLoad({key:'a'});const op=s.tick().loads[0];assert.equal(s.requestUnload('a'),true);assert.equal(s.completeLoad('a',op.token,{}),false);assert.equal(s.snapshot().activeCount,0);
});
test('pinned resident chunks cannot be unloaded until every pin is released',()=>{
 const s=createMspChunkLifecycle();s.requestLoad({key:'a'});const load=s.tick().loads[0];s.completeLoad('a',load.token);
 assert.equal(s.pin('a'),true);assert.equal(s.pin('a'),true);s.requestUnload('a');assert.equal(s.tick().unloads.length,0);
 assert.equal(s.unpin('a'),true);assert.equal(s.tick().unloads.length,0);assert.equal(s.unpin('a'),true);
 const unload=s.tick().unloads[0];assert.equal(unload.key,'a');assert.equal(s.completeUnload('a',unload.token),true);assert.equal(s.snapshot().activeCount,0);
});
test('a renewed load request during unload schedules a fresh generation after release',()=>{
 const s=createMspChunkLifecycle();s.requestLoad({key:'a'});const load=s.tick().loads[0];s.completeLoad('a',load.token);
 s.requestUnload('a');const unload=s.tick().unloads[0];s.requestLoad({key:'a',priority:7,distance:3});
 assert.equal(s.completeUnload('a',unload.token),true);assert.equal(s.snapshot().queuedCount,1);
 const next=s.tick().loads[0];assert.equal(next.key,'a');assert.equal(next.priority,7);assert.notEqual(next.token,load.token);
});
test('requesting a resident chunk cancels pending unload and updates recency',()=>{
 const s=createMspChunkLifecycle();s.requestLoad({key:'a'});const op=s.tick().loads[0];s.completeLoad('a',op.token);s.requestUnload('a');
 s.requestLoad({key:'a',priority:5});assert.equal(s.tick().unloads.length,0);assert.equal(s.snapshot().chunks[0].unloadRequested,false);
});
test('unload requests and loads are stable for equal recency and lexical keys',()=>{
 const s=createMspChunkLifecycle({maxResidentChunks:4,loadBudget:4,unloadBudget:4});
 for(const key of ['c','b','a'])s.requestLoad({key});const ops=s.tick().loads;for(const op of ops)s.completeLoad(op.key,op.token);
 for(const key of ['c','b','a'])s.requestUnload(key);assert.deepEqual(s.tick().unloads.map(x=>x.key),['a','b','c']);
});
test('invalid keys, coordinates, and budgets fail closed',()=>{
 const s=createMspChunkLifecycle();assert.throws(()=>s.requestLoad({key:'',distance:0}),/invalid/);assert.throws(()=>s.requestLoad({key:'a',distance:-1}),/invalid/);assert.throws(()=>s.tick({loadBudget:-1}),/budgets/);assert.throws(()=>createMspChunkLifecycle({maxResidentChunks:0}),/positive/);
});
test('snapshots and returned operation batches are immutable and do not expose payload mutation',()=>{
 const s=createMspChunkLifecycle();s.requestLoad({key:'a'});const op=s.tick();assert.ok(Object.isFrozen(op));assert.ok(Object.isFrozen(op.loads));assert.ok(Object.isFrozen(s.snapshot()));assert.ok(Object.isFrozen(s.snapshot().chunks));
});
