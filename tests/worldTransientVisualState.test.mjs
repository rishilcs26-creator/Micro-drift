import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldTransientVisualState} from '../src/worldTransientVisualState.js';
test('transient world visuals are independently owned per destination',()=>{
 const a=createWorldTransientVisualState(),b=createWorldTransientVisualState();
 assert.notEqual(a.dynamicDominoes,b.dynamicDominoes);
 a.dynamicDominoes.push({id:'domino'});a.skidMarkIndex=12;a.sparkClock=.08;a.driftSparks={id:'sparks'};a.driftSmoke={id:'smoke'};a.smokeClock=.2;a.tireSpray={id:'spray'};a.roadRippleState={id:'ripples'};
 assert.equal(b.dynamicDominoes.length,0);assert.equal(b.skidMarkIndex,0);assert.equal(b.sparkClock,0);assert.equal(b.driftSparks,null);assert.equal(b.driftSmoke,null);assert.equal(b.smokeClock,0);assert.equal(b.tireSpray,null);assert.equal(b.roadRippleState,null);
});
test('transient world visuals start with bounded effect pools unallocated',()=>{
 const state=createWorldTransientVisualState();
 assert.equal(state.skidMarkMesh,null);assert.equal(state.driftSparks,null);assert.equal(state.driftSmoke,null);assert.equal(state.smokeClock,0);assert.equal(state.tireSpray,null);assert.equal(state.roadRippleState,null);assert.equal(state.skidMarkClock,0);assert.equal(state.skidMarkIndex,0);
});
