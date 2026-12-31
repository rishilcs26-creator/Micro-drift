import test from 'node:test';
import assert from 'node:assert/strict';
import { createDestinationLoopTransitionCoordinator } from '../src/destinationLoopTransitionCoordinator.js';
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};}
function setup(overrides={}) {
 const disposed=[],committed=[],states=[];
 const coordinator=createDestinationLoopTransitionCoordinator({
  prepare:async request=>({id:request.toMapId}),commit:(world,request)=>{committed.push({world,request});return 'swapped';},
  dispose:world=>disposed.push(world),onState:state=>states.push(state),...overrides
 });
 return {coordinator,disposed,committed,states};
}
test('destination is committed only after staging resolves',async()=>{
 const gate=deferred(),f=setup({prepare:()=>gate.promise});
 const pending=f.coordinator.request({fromMapId:'bigsur',toMapId:'waikiki01'});
 assert.equal(f.coordinator.getState().status,'preparing');assert.equal(f.committed.length,0);
 const world={id:'waikiki01'};gate.resolve(world);
 const result=await pending;assert.equal(result.status,'committed');assert.equal(f.committed[0].world,world);assert.deepEqual(f.disposed,[]);
});
test('a superseded staged destination is disposed and never committed',async()=>{
 const first=deferred(),f=setup({prepare:request=>request.toMapId==='waikiki01'?first.promise:Promise.resolve({id:request.toMapId})});
 const old=f.coordinator.request({fromMapId:'bigsur',toMapId:'waikiki01'});
 const fresh=await f.coordinator.request({fromMapId:'bigsur',toMapId:'agumbe'});
 first.resolve({id:'waikiki01'});
 assert.equal((await old).status,'stale');assert.equal(fresh.status,'committed');
 assert.deepEqual(f.disposed,[{id:'waikiki01'}]);assert.equal(f.committed.length,1);
});
test('cancel invalidates a preparation already in flight',async()=>{
 const gate=deferred(),f=setup({prepare:()=>gate.promise});
 const pending=f.coordinator.request({fromMapId:'bigsur',toMapId:'waikiki01'});f.coordinator.cancel();
 const world={id:'late'};gate.resolve(world);assert.equal((await pending).status,'stale');assert.deepEqual(f.disposed,[world]);assert.equal(f.committed.length,0);
});
test('failed preparation leaves active world uncommitted',async()=>{
 const f=setup({prepare:async()=>{throw new Error('asset failed');}});
 const result=await f.coordinator.request({fromMapId:'bigsur',toMapId:'agumbe'});
 assert.equal(result.status,'failed');assert.equal(f.committed.length,0);assert.equal(f.coordinator.getState().status,'failed');
});
test('failed atomic commit disposes staged world',async()=>{
 const world={id:'staged'},f=setup({prepare:async()=>world,commit:()=>{throw new Error('swap rejected');}});
 const result=await f.coordinator.request({fromMapId:'bigsur',toMapId:'agumbe'});
 assert.equal(result.status,'failed');assert.deepEqual(f.disposed,[world]);assert.equal(f.coordinator.getState().status,'failed');
});
test('disposal invalidates in-flight staging',async()=>{
 const gate=deferred(),f=setup({prepare:()=>gate.promise});
 const pending=f.coordinator.request({fromMapId:'bigsur',toMapId:'agumbe'});f.coordinator.dispose();
 const world={id:'late'};gate.resolve(world);assert.equal((await pending).status,'stale');assert.deepEqual(f.disposed,[world]);assert.equal(f.coordinator.getState().status,'disposed');
});
test('malformed map pair is rejected',async()=>{
 const f=setup();await assert.rejects(f.coordinator.request({fromMapId:'bigsur',toMapId:'bigsur'}),/distinct source and destination/);
});
