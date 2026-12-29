import test from 'node:test';import assert from 'node:assert/strict';
import {createPCResolutionState,resetPCResolutionState,stepPCResolutionBudget} from '../src/pcAdaptiveResolution.js';
test('sustained GPU pressure gradually reduces render scale',()=>{const s=createPCResolutionState({basePixelRatio:2});for(let i=0;i<800;i++)stepPCResolutionBudget(s,25);assert.ok(s.scale<1);assert.ok(s.scale>=s.minScale);});
test('sustained GPU headroom restores resolution conservatively',()=>{const s=createPCResolutionState();s.scale=.8;for(let i=0;i<1000;i++)stepPCResolutionBudget(s,8);assert.ok(s.scale>.8);assert.ok(s.scale<=1);});
test('invalid samples do not mutate adaptive resolution state',()=>{const s=createPCResolutionState(),before={...s};stepPCResolutionBudget(s,NaN);assert.deepEqual(s,before);});
test('resolution controller enforces configured lower bound',()=>{const s=createPCResolutionState({minScale:.75,maxScale:.9});for(let i=0;i<2000;i++)stepPCResolutionBudget(s,50);assert.ok(s.scale>=.75&&s.scale<=.9);});
test('graphics profile reset restores full selected pixel ratio and clears history',()=>{const s=createPCResolutionState();for(let i=0;i<800;i++)stepPCResolutionBudget(s,25);resetPCResolutionState(s,1.75);assert.equal(s.scale,1);assert.equal(s.basePixelRatio,1.75);assert.equal(s.samples,0);});
