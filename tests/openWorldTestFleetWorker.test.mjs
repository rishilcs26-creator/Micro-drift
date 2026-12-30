import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldFleetWorkerRuntime} from '../src/openWorldFleetWorkerRuntime.js';
import {createOpenWorldTestFleetWorker} from '../src/openWorldTestFleetWorkerBridge.js';
import {createOpenWorldCoveragePlan} from '../src/openWorldCoveragePlan.js';

const environment={
 terrain:{roads:[],extent:600,segments:24,seed:1,roadClearance:34,maxRelief:12,edgeFade:100,detailExtent:0,detailSeed:2,detailRoadClearance:34,detailMaxRelief:0},
 surface:{halfExtent:600,tileSize:100,baseSurface:'grass',seed:1}
};
const plan=createOpenWorldCoveragePlan({halfExtent:500,agentCount:1,gridColumns:1,lanesPerCell:8,seed:4});
const config={plan,options:{mapId:'worker-test',maxAgents:1,batchSize:1,initialBatchSize:1,frameBudgetMs:2.5,targetFrameMs:16.7,sampleInterval:1,sampleCapacity:8,halfExtent:600,gridColumns:10,gridRows:10},environment,bounds:{minX:-600,maxX:600,minZ:-600,maxZ:600},staticColliders:{segments:[],circles:[]}};

import {readFileSync} from 'node:fs';

test('deployed QA worker module graph uses versioned cache keys for phase telemetry',()=>{
 const read=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
 const main=read('main.js'),bridge=read('openWorldTestFleetWorkerBridge.js'),worker=read('openWorldTestFleetWorker.js'),runtime=read('openWorldFleetWorkerRuntime.js'),index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(main,/openWorldTestFleetWorkerBridge\.js\?v=qa-fleet-phase-cost-telemetry-1/);
 assert.ok(index.includes('src/main.js?v=')&&index.includes('&qa-unique-coverage-sectors-1')&&index.includes('&qa-traction-demand-telemetry-1')&&index.includes('&qa-continuous-coverage-ledger-1' )&&index.includes('&pc-height-fog-aerial-perspective-1'));
 assert.match(bridge,/openWorldTestFleetWorker\.js\?v=qa-worker-throughput-rtt-3/);
 assert.match(bridge,/openWorldTestFleet\.js\?v=qa-traction-demand-telemetry-1/);
 assert.match(worker,/openWorldFleetWorkerRuntime\.js\?v=qa-traction-demand-telemetry-1/);
 assert.match(runtime,/openWorldTestFleet\.js\?v=qa-traction-demand-telemetry-1/);
 assert.match(runtime,/openWorldFleetEnvironment\.js\?v=qa-fleet-phase-cost-telemetry-1/);
});

test('worker runtime applies a separate off-main-thread compute budget',()=>{const messages=[],runtime=createOpenWorldFleetWorkerRuntime(message=>messages.push(message));runtime.handleMessage({type:'init',config:{...config,workerFrameBudgetMs:6.25}});assert.equal(messages[0].report.performance.budgetMs,6.25);});
test('worker step echoes the main-thread timestamp for round-trip telemetry',()=>{const messages=[],runtime=createOpenWorldFleetWorkerRuntime(message=>messages.push(message));runtime.handleMessage({type:'init',config});runtime.handleMessage({type:'step',dt:.05,frameTimeMs:16.7,mainSentAt:123.456});const completed=messages.filter(message=>message.type==='step-complete').at(-1);assert.equal(completed.mainSentAt,123.456);});
test('worker runtime initializes production physics fleet with deterministic terrain samplers',()=>{
 const messages=[],runtime=createOpenWorldFleetWorkerRuntime(message=>messages.push(message));
 runtime.handleMessage({type:'init',config});
 assert.equal(messages[0].type,'ready');
 assert.equal(messages[0].report.mapId,'worker-test');
 assert.equal(messages[0].report.agentCount,1);
 assert.ok(Number.isFinite(messages[0].vehicles[0].x));
});

test('worker report snapshots include measured serialization and vehicle-copy cost',()=>{
 const messages=[],runtime=createOpenWorldFleetWorkerRuntime(message=>messages.push(message));
 runtime.handleMessage({type:'init',config});
 const ready=messages[0].report.performance;
 assert.equal(ready.snapshotCount,1);
 assert.ok(Number.isFinite(ready.snapshotMs));
 runtime.handleMessage({type:'report'});
 const report=messages.filter(message=>message.type==='snapshot').at(-1).report.performance;
 assert.equal(report.snapshotCount,2);
 assert.ok(report.maxSnapshotMs>=report.snapshotMs);
});

test('worker runtime advances physics and serves current report snapshots',()=>{
 const messages=[],runtime=createOpenWorldFleetWorkerRuntime(message=>messages.push(message));
 runtime.handleMessage({type:'init',config});
 runtime.handleMessage({type:'step',dt:.05,frameTimeMs:16.7});
 runtime.handleMessage({type:'report'});
 const complete=messages.find(message=>message.type==='step-complete');
 const report=messages.filter(message=>message.type==='snapshot').at(-1);
 assert.ok(complete);
 assert.equal(report.report.processedPhysicsSteps,1);
 assert.equal(report.report.elapsedSeconds,.05);
});

test('worker runtime sends full report snapshots at one-second intervals, not every physics message',()=>{
 const messages=[],runtime=createOpenWorldFleetWorkerRuntime(message=>messages.push(message));
 runtime.handleMessage({type:'init',config});
 for(let i=0;i<19;i++)runtime.handleMessage({type:'step',dt:.05,frameTimeMs:16.7});
 const interim=messages.filter(message=>message.type==='step-complete');
 assert.equal(interim.length,19);
 assert.ok(interim.every(message=>message.report===null&&message.vehicles===null));
 runtime.handleMessage({type:'step',dt:.05,frameTimeMs:16.7});
 const latest=messages.filter(message=>message.type==='step-complete').at(-1);
 assert.equal(latest.report.elapsedSeconds,1);
 assert.equal(latest.report.processedPhysicsSteps,20);
 assert.equal(latest.vehicles.length,1);
});

test('worker bridge exposes measured round-trip latency in execution telemetry',async()=>{const original=globalThis.Worker;class EchoWorker{constructor(){this.listeners={};}addEventListener(type,fn){this.listeners[type]=fn;}postMessage(message){if(message.type==='init')queueMicrotask(()=>this.listeners.message?.({data:{type:'ready',report:{mapId:'worker-test',agentCount:1,performance:{}},vehicles:[]}}));if(message.type==='step')queueMicrotask(()=>this.listeners.message?.({data:{type:'step-complete',mainSentAt:message.mainSentAt}}));}terminate(){}}globalThis.Worker=EchoWorker;try{const fleet=createOpenWorldTestFleetWorker(config);fleet.step(.05,{frameTimeMs:16.7});await new Promise(resolve=>setTimeout(resolve,10));const execution=fleet.getReport().execution;assert.ok(execution.workerRoundTripMs.samples>=1);assert.ok(Number.isFinite(execution.workerRoundTripMs.lastMs));fleet.dispose();}finally{if(original===undefined)delete globalThis.Worker;else globalThis.Worker=original;}});
test('silent worker startup is timed out and reported as an explicit fallback state',async()=>{const original=globalThis.Worker;class SilentWorker{constructor(){this.listeners={};}addEventListener(k,fn){this.listeners[k]=fn;}postMessage(){}terminate(){this.terminated=true;}}globalThis.Worker=SilentWorker;try{const fleet=createOpenWorldTestFleetWorker({...config,startupTimeoutMs:50,fallbackTimeoutMs:2000});assert.equal(fleet.getReport().execution.mode,'starting');await new Promise(resolve=>setTimeout(resolve,80));assert.ok(['fallback-starting','main-thread-fallback'].includes(fleet.getReport().execution.mode));assert.match(fleet.getReport().execution.fallbackReason,/startup timed out/);fleet.dispose();}finally{if(original===undefined)delete globalThis.Worker;else globalThis.Worker=original;}});
test('worker bridge coalesces frame deltas and exposes execution telemetry',async()=>{
 const original=globalThis.Worker;
 class FakeWorker{
  constructor(){this.listeners={};this.runtime=createOpenWorldFleetWorkerRuntime(data=>queueMicrotask(()=>this.listeners.message?.({data})));}
  addEventListener(type,callback){this.listeners[type]=callback;}
  postMessage(data){queueMicrotask(()=>this.runtime.handleMessage(data));}
  terminate(){}
 }
 globalThis.Worker=FakeWorker;
 try{
  const fleet=createOpenWorldTestFleetWorker(config);
  await new Promise(resolve=>setTimeout(resolve,0));
  fleet.step(.05,{frameTimeMs:16.7});
  await new Promise(resolve=>setTimeout(resolve,0));
  const report=fleet.requestReport();
  await new Promise(resolve=>setTimeout(resolve,0));
  const latest=fleet.getReport();
  assert.equal(latest.mapId,'worker-test');
  assert.equal(latest.execution.mode,'worker');
  assert.equal(latest.execution.pendingSeconds,0);
  assert.ok(latest.processedPhysicsSteps>=1);
  fleet.dispose();
 }finally{if(original===undefined)delete globalThis.Worker;else globalThis.Worker=original;}
});
