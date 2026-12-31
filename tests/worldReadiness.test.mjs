import test from 'node:test';
import assert from 'node:assert/strict';
import {getMissingWorldResources,getWorldReadinessSnapshot} from '../src/worldReadiness.js';

test('fully constructed world is ready and reports no missing resources',()=>{
 const resources={scene:{},renderer:{},car:{},clock:{}};
 assert.deepEqual(getMissingWorldResources(resources),[]);
 assert.deepEqual(getWorldReadinessSnapshot({worldReady:true,...resources}),{ready:true,missing:[]});
});

test('readiness identifies each missing core resource by its stable name',()=>{
 assert.deepEqual(getMissingWorldResources({scene:{},renderer:null,car:undefined,clock:{}}),['renderer','player-vehicle']);
 assert.deepEqual(getWorldReadinessSnapshot({worldReady:true,scene:{},renderer:null,car:undefined,clock:{}}),{ready:false,missing:['renderer','player-vehicle']});
});

test('present resources do not become empty nested array entries',()=>{
 const snapshot=getWorldReadinessSnapshot({worldReady:true,scene:{},renderer:{},car:{},clock:{}});
 assert.equal(snapshot.missing.length,0);
 assert.equal(snapshot.missing.join(', '),'');
 assert.equal(snapshot.ready,true);
});

test('resources alone cannot mark a world ready before world construction confirms it',()=>{
 assert.equal(getWorldReadinessSnapshot({worldReady:false,scene:{},renderer:{},car:{},clock:{}}).ready,false);
});
