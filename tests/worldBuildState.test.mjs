import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorldBuildState} from '../src/worldBuildState.js';
const vector=()=>({x:0,y:0,z:0});
const detector=()=>({reset(){},update(){return null;}});
test('each destination receives isolated route, collision and scenery build state',()=>{
 const a=createWorldBuildState({createVector3:vector,createLoopGateDetector:detector}),b=createWorldBuildState({createVector3:vector,createLoopGateDetector:detector});
 for(const key of ['START_POS','routeCheckpoints','TRACK_COLLIDERS','sceneryRoute','stuntRamps','destinationLoopGateDetector'])assert.notEqual(a[key],b[key]);
 a.routeCheckpoints.push({id:'checkpoint'});a.TRACK_COLLIDERS.segments.push({id:'wall'});a.sceneryRoute.push([1,2]);
 assert.equal(b.routeCheckpoints.length,0);assert.equal(b.TRACK_COLLIDERS.segments.length,0);assert.equal(b.sceneryRoute.length,0);
});
test('destination build state preserves existing start yaw and scenery defaults',()=>{
 const state=createWorldBuildState({createVector3:vector,createLoopGateDetector:detector});
 assert.deepEqual(state.START_POS,{x:0,y:0,z:0});assert.equal(state.startYaw,-Math.PI/2);assert.equal(state.sceneryPlacement,false);assert.equal(state.sceneryLaneWidth,0);assert.deepEqual(state.TRACK_COLLIDERS,{segments:[],circles:[]});assert.deepEqual(state.stuntRamps,[]);assert.equal(state.stuntRamp,null);assert.equal(state.lastDestinationLoopGateEvent,null);
});
test('invalid vector factories are rejected',()=>{assert.throws(()=>createWorldBuildState(),/Vector3 factory/);assert.throws(()=>createWorldBuildState({createVector3:()=>null,createLoopGateDetector:detector}),/return an object/);assert.throws(()=>createWorldBuildState({createVector3:vector,createLoopGateDetector:detector}),/loop-gate detector factory/);});
