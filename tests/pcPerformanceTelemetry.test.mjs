import test from 'node:test';
import assert from 'node:assert/strict';
import {snapshotPCPerformanceTelemetry} from '../src/pcPerformanceTelemetry.js';
test('PC performance snapshot reports GPU timing and applied renderer ratio',()=>{
 const snapshot=snapshotPCPerformanceTelemetry({gpuTimer:{supported:true,lastFrameMs:13.4567},resolutionState:{basePixelRatio:2,scale:.85,targetFrameMs:16.67,averageFrameMs:14.2,samples:81,overBudgetFrames:2,headroomFrames:0},renderer:{getPixelRatio:()=>1.7},profile:{id:'ultra'}});
 assert.deepEqual(snapshot,{profile:'ultra',gpuTimerSupported:true,gpuFrameMs:13.457,basePixelRatio:2,renderScale:.85,effectivePixelRatio:1.7,targetFrameMs:16.67,averageGpuFrameMs:14.2,sampleCount:81,overBudgetFrames:2,headroomFrames:0});
 assert.equal(Object.isFrozen(snapshot),true);
});
test('unsupported GPU timing is represented as unavailable rather than fabricated',()=>{
 const snapshot=snapshotPCPerformanceTelemetry({gpuTimer:{supported:false,lastFrameMs:null},resolutionState:{},profile:null});
 assert.equal(snapshot.gpuTimerSupported,false);assert.equal(snapshot.gpuFrameMs,null);assert.equal(snapshot.profile,'unknown');assert.equal(snapshot.effectivePixelRatio,1);
});
test('corrupted diagnostic inputs are clamped to finite safe values',()=>{
 const snapshot=snapshotPCPerformanceTelemetry({gpuTimer:{supported:true,lastFrameMs:Infinity},resolutionState:{basePixelRatio:Infinity,scale:NaN,targetFrameMs:NaN,averageFrameMs:Infinity,samples:Infinity,overBudgetFrames:-9,headroomFrames:100000},renderer:{getPixelRatio(){throw new Error('context unavailable');}}});
 assert.equal(snapshot.gpuFrameMs,null);assert.equal(snapshot.basePixelRatio,1);assert.equal(snapshot.renderScale,1);assert.equal(snapshot.averageGpuFrameMs,16.67);assert.equal(snapshot.sampleCount,0);assert.equal(snapshot.overBudgetFrames,0);assert.equal(snapshot.headroomFrames,10000);assert.equal(snapshot.effectivePixelRatio,1);
});
