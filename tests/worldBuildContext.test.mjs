import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldBuildContext,createWorldBuildContextRegistry} from '../src/worldBuildContext.js';
const fill=context=>{context.set('scene',{});context.set('collision',{});context.set('runtime',{});};

test('world context stages destination references and seals only when core runtime is present',()=>{
 const context=createWorldBuildContext('agumbe',1);
 context.set('scene',{id:'scene'});context.set('collision',{id:'collision'});
 assert.throws(()=>context.seal(),/runtime/);
 context.set('runtime',{id:'runtime'});assert.equal(context.seal(),true);assert.equal(context.activate(),true);
 assert.deepEqual(context.snapshot(),{mapId:'agumbe',generation:1,status:'active',slots:['scene','collision','runtime'],ownedResourceCount:0});
 assert.throws(()=>context.set('late',{}),/active/);
});

test('registry commits a complete staged context and retires the previous one',()=>{
 const registry=createWorldBuildContextRegistry(),first=registry.begin('bigsur');fill(first);registry.commit(first);
 const second=registry.begin('waikiki01');fill(second);registry.commit(second);
 assert.equal(registry.current,second);assert.equal(first.snapshot().status,'disposed');
 assert.equal(registry.snapshot().staging,null);assert.equal(registry.snapshot().current.mapId,'waikiki01');
});

test('stale staging is discarded and owned resources dispose in reverse order',()=>{
 const registry=createWorldBuildContextRegistry(),calls=[],first=registry.begin('bigsur');
 first.own({dispose:()=>calls.push('a')});first.own({dispose:()=>calls.push('b')});
 const second=registry.begin('agumbe');assert.equal(first.snapshot().status,'disposed');assert.deepEqual(calls,['b','a']);
 fill(second);registry.commit(second);
});

test('discard and disposal are idempotent and ownership errors are rejected',()=>{
 const registry=createWorldBuildContextRegistry(),context=registry.begin('waikiki02');
 assert.throws(()=>context.own({}),/dispose/);assert.equal(registry.discard(context),true);assert.equal(registry.discard(context),false);
 assert.equal(context.dispose(),false);
});

test('retirement failure cannot roll back or misreport the newly active context',()=>{const registry=createWorldBuildContextRegistry(),first=registry.begin('bigsur');fill(first);first.own({dispose(){throw new Error('old-world cleanup failure');}});registry.commit(first);const second=registry.begin('agumbe');fill(second);const result=registry.commit(second);assert.equal(result.current,second);assert.equal(registry.current,second);assert.equal(second.snapshot().status,'active');assert.ok(result.retirementError instanceof AggregateError);assert.equal(first.snapshot().status,'disposed');});
