import test from 'node:test';import assert from 'node:assert/strict';
import {createPCResolutionState,resetPCResolutionState,stepPCResolutionBudget} from '../src/pcAdaptiveResolution.js';
test('sustained GPU pressure gradually reduces render scale',()=>{const s=createPCResolutionState({basePixelRatio:2});for(let i=0;i<800;i++)stepPCResolutionBudget(s,25);assert.ok(s.scale<1);assert.ok(s.scale>=s.minScale);});
test('sustained GPU headroom restores resolution conservatively',()=>{const s=createPCResolutionState();s.scale=.8;for(let i=0;i<1000;i++)stepPCResolutionBudget(s,8);assert.ok(s.scale>.8);assert.ok(s.scale<=1);});
test('invalid samples do not mutate adaptive resolution state',()=>{const s=createPCResolutionState(),before={...s};stepPCResolutionBudget(s,NaN);assert.deepEqual(s,before);});
test('resolution controller enforces configured lower bound',()=>{const s=createPCResolutionState({minScale:.75,maxScale:.9});for(let i=0;i<2000;i++)stepPCResolutionBudget(s,50);assert.ok(s.scale>=.75&&s.scale<=.9);});
test('graphics profile reset restores full selected pixel ratio and clears history',()=>{const s=createPCResolutionState();for(let i=0;i<800;i++)stepPCResolutionBudget(s,25);resetPCResolutionState(s,1.75);assert.equal(s.scale,1);assert.equal(s.basePixelRatio,1.75);assert.equal(s.samples,0);});
test('non-finite configuration values fall back to safe finite defaults',()=>{const s=createPCResolutionState({basePixelRatio:NaN,targetFrameMs:Infinity,minScale:NaN,maxScale:Infinity});assert.equal(s.basePixelRatio,2);assert.equal(s.targetFrameMs,16.67);assert.equal(s.minScale,.68);assert.equal(s.maxScale,1);assert.ok(Number.isFinite(s.scale));});
test('inverted scale bounds are normalized and reset stays within the range',()=>{const s=createPCResolutionState({minScale:.92,maxScale:.7});assert.equal(s.minScale,.92);assert.equal(s.maxScale,.92);assert.equal(s.scale,.92);resetPCResolutionState(s,NaN);assert.equal(s.scale,.92);assert.equal(s.basePixelRatio,2);});
test('configured maximum below one is respected from initialization and reset',()=>{const s=createPCResolutionState({minScale:.6,maxScale:.82});assert.equal(s.scale,.82);resetPCResolutionState(s,1.5);assert.equal(s.scale,.82);for(let i=0;i<1000;i++)stepPCResolutionBudget(s,8);assert.ok(s.scale<=.82);});


test('corrupted adaptive resolution state is normalized before applying a fresh GPU sample',()=>{
 const state=createPCResolutionState();
 state.basePixelRatio=Infinity;state.targetFrameMs=NaN;state.minScale=.9;state.maxScale=.7;
 state.scale=NaN;state.averageFrameMs=Infinity;state.samples=NaN;
 state.overBudgetFrames=Infinity;state.headroomFrames=-4;state.cooldown=NaN;
 stepPCResolutionBudget(state,20);
 assert.equal(state.basePixelRatio,2);
 assert.equal(state.targetFrameMs,16.67);
 assert.equal(state.minScale,.9);
 assert.equal(state.maxScale,.9);
 assert.equal(state.scale,.9);
 assert.ok(Number.isFinite(state.averageFrameMs));
 assert.equal(state.samples,1);
 assert.equal(state.overBudgetFrames,0);
 assert.equal(state.headroomFrames,0);
 assert.equal(state.cooldown,0);
});

test('reset repairs corrupted adaptive resolution bounds before restoring the selected profile',()=>{
 const state=createPCResolutionState();
 state.minScale=.95;state.maxScale=.6;state.scale=Infinity;state.averageFrameMs=NaN;
 resetPCResolutionState(state,1.75);
 assert.equal(state.minScale,.95);
 assert.equal(state.maxScale,.95);
 assert.equal(state.scale,.95);
 assert.equal(state.basePixelRatio,1.75);
 assert.equal(state.averageFrameMs,state.targetFrameMs);
 assert.equal(state.samples,0);
});
