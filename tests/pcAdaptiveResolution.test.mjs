import test from 'node:test';
import assert from 'node:assert/strict';
import {createPCResolutionState,stepPCResolutionBudget} from '../src/pcAdaptiveResolution.js';
test('sustained frame-time pressure gradually reduces PC render scale',()=>{
 const state=createPCResolutionState({basePixelRatio:2});
 for(let i=0;i<800;i++)stepPCResolutionBudget(state,25);
 assert.ok(state.scale<1);
 assert.ok(state.scale>=state.minScale);
});
test('sustained headroom restores resolution conservatively',()=>{
 const state=createPCResolutionState();
 state.scale=.8;
 for(let i=0;i<1000;i++)stepPCResolutionBudget(state,8);
 assert.ok(state.scale>.8);
 assert.ok(state.scale<=1);
});
test('invalid samples do not mutate adaptive resolution state',()=>{
 const state=createPCResolutionState();
 const before={...state};
 stepPCResolutionBudget(state,NaN);
 assert.deepEqual(state,before);
});
test('resolution controller enforces configured lower and upper bounds',()=>{
 const state=createPCResolutionState({minScale:.75,maxScale:.9});
 for(let i=0;i<2000;i++)stepPCResolutionBudget(state,50);
 assert.ok(state.scale>=.75&&state.scale<=.9);
});
