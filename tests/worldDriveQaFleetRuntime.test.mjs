import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../src/maps.js';
import {createWorldDriveQaFleetRuntime} from '../src/worldDriveQaFleetRuntime.js';

function fakeStorage(){
 const values=new Map();
 return {values,getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function fakeEngineFactory(){
 return ()=>{
  const engine={
   config:{maxSteerAngle:.55},x:0,z:0,yaw:0,speed:0,vx:0,vz:0,distance:0,collisionCount:0,damage:0,rpm:1000,drifting:false,
   reset({x=0,z=0,yaw=0}={}){this.x=x;this.z=z;this.yaw=yaw;this.speed=0;this.vx=0;this.vz=0;this.distance=0;this.collisionCount=0;this.damage=0;return this;},
   step(dt,controls){this.speed=Math.min(8,this.speed+controls.throttle*dt*4);this.yaw+=controls.steer*dt*.1;this.vx=Math.sin(this.yaw)*this.speed;this.vz=Math.cos(this.yaw)*this.speed;this.x+=this.vx*dt;this.z+=this.vz*dt;this.distance+=this.speed*dt;return {x:this.x,z:this.z,yaw:this.yaw,speed:this.speed,rpm:1000,drifting:false};}
  };
  return engine;
 };
}

test('map-wide QA fleet provisions 200 isolated logical agents for each destination without eager physics allocation',()=>{
 let engines=0;
 const runtime=createWorldDriveQaFleetRuntime({engineFactory:()=>{engines++;return fakeEngineFactory()();}});
 const snapshot=runtime.snapshot();
 assert.equal(snapshot.mapCount,Object.keys(MAPS).length);
 assert.equal(snapshot.agentsPerMap,200);
 assert.equal(snapshot.agentCount,Object.keys(MAPS).length*200);
 assert.equal(snapshot.maxStepsPerTick,8);
 assert.equal(snapshot.maxMillisecondsPerTick,4);
 assert.equal(engines,0,'agent engines are created lazily inside the time-sliced scheduler');
});

test('active-session QA fleet steps only a small isolated slice and stops scheduling cleanly',()=>{
 const callbacks=[],cancelled=[];
 const runtime=createWorldDriveQaFleetRuntime({
  mapIds:['desk'],agentsPerMap:6,maxStepsPerTick:8,maxMillisecondsPerTick:100,
  engineFactory:fakeEngineFactory(),isPlayerActive:()=>true,
  scheduleIdle:callback=>{callbacks.push(callback);return callbacks.length;},
  cancelIdle:handle=>cancelled.push(handle)
 });
 assert.equal(runtime.start(),true);
 assert.equal(runtime.start(),false,'start is idempotent');
 callbacks.shift()();
 assert.equal(runtime.snapshot().totalSteps,2,'active player session receives a two-agent slice');
 assert.equal(runtime.snapshot().maps[0].agentsStepped,2);
 assert.equal(runtime.agentTelemetry().filter(agent=>agent.steps>0).length,2);
 assert.equal(runtime.stop(),true);
 assert.equal(runtime.stop(),false);
 assert.equal(cancelled.length,1);
 assert.equal(runtime.isRunning(),false);
});

test('QA fleet checkpoint persistence restores agent pose and map coverage across runtime sessions',()=>{
 const storage=fakeStorage(),options={mapIds:['desk'],agentsPerMap:2,maxStepsPerTick:2,maxMillisecondsPerTick:100,storage,checkpointIntervalTicks:1,engineFactory:fakeEngineFactory()};
 const first=createWorldDriveQaFleetRuntime(options);
 assert.equal(first.tickOnce(2).processed,2);
 assert.equal(first.snapshot().persistence.enabled,true);
 assert.equal(storage.values.has('macro-drift.qa-fleet-checkpoint.v1'),true);
 const before=first.snapshot();
 const resumed=createWorldDriveQaFleetRuntime(options);
 assert.equal(resumed.snapshot().totalSteps,before.totalSteps);
 assert.equal(resumed.snapshot().maps[0].coveredCells,before.maps[0].coveredCells);
 assert.equal(resumed.snapshot().persistence.source,'primary');
 assert.equal(resumed.tickOnce(2).processed,2);
 assert.equal(resumed.snapshot().totalSteps,4);
});

test('real isolated vehicle engine produces finite route-following telemetry',()=>{
 const runtime=createWorldDriveQaFleetRuntime({mapIds:['desk'],agentsPerMap:1,maxStepsPerTick:1,maxMillisecondsPerTick:1000});
 const result=runtime.tickOnce(1);
 assert.equal(result.processed,1);
 const [agent]=runtime.agentTelemetry();
 assert.equal(agent.steps,1);
 assert.equal(agent.errors,0);
 assert.equal(agent.nonFinite,0);
 assert.ok(Number.isFinite(agent.last.x)&&Number.isFinite(agent.last.z));
 assert.ok(Number.isFinite(agent.last.speed));
 assert.ok(Number.isFinite(agent.last.routeProgress));
 assert.ok(agent.last.routeLength>0);
});

test('QA fleet validates invalid runtime budgets and callback contracts',()=>{
 assert.throws(()=>createWorldDriveQaFleetRuntime({dt:0}),RangeError);
 assert.throws(()=>createWorldDriveQaFleetRuntime({dt:.2}),RangeError);
 assert.throws(()=>createWorldDriveQaFleetRuntime({checkpointIntervalTicks:0}),RangeError);
 assert.throws(()=>createWorldDriveQaFleetRuntime({isPlayerActive:true}),/callbacks must be functions/);
});


test('adaptive QA fleet budget throttles work under frame pressure and reports the selected slice',()=>{
 const callbacks=[];
 const runtime=createWorldDriveQaFleetRuntime({
  mapIds:['desk'],agentsPerMap:5,maxStepsPerTick:8,maxMillisecondsPerTick:100,
  engineFactory:fakeEngineFactory(),isPlayerActive:()=>true,getStepBudget:({playerActive,maxStepsPerTick})=>playerActive?1:maxStepsPerTick,
  scheduleIdle:callback=>{callbacks.push(callback);return callbacks.length;},cancelIdle:()=>{}
 });
 runtime.start();callbacks.shift()();
 assert.equal(runtime.snapshot().lastStepBudget,1);
 assert.equal(runtime.snapshot().totalSteps,1);
 runtime.stop();
});


test('200-car destination swarm rotates through six distinct handling and exploration profiles',()=>{
 const runtime=createWorldDriveQaFleetRuntime({mapIds:['desk'],agentsPerMap:12,maxStepsPerTick:12,maxMillisecondsPerTick:1000,engineFactory:fakeEngineFactory()});
 const result=runtime.tickOnce(12);
 assert.equal(result.processed,12);
 const behaviors=new Set(runtime.agentTelemetry().map(agent=>agent.last?.behavior));
 assert.deepEqual([...behaviors].sort(),['drift-entry','high-speed','line-follow','off-road-probe','road-shoulder','slalom'].sort());
 assert.equal(runtime.agentTelemetry().every(agent=>agent.errors===0&&agent.nonFinite===0),true);
});


function eventEngineFactory(){
 return ()=>{
  const engine=fakeEngineFactory()();
  engine.step=function(){
   this.x=5000;this.z=5000;this.speed=7;this.distance+=.12;this.collisionCount++;this.damage=.2;
   return {x:this.x,z:this.z,yaw:this.yaw,speed:this.speed,rpm:1400,drifting:true};
  };
  return engine;
 };
}

test('QA fleet records, persists and exports collision, off-road and drift intelligence',()=>{
 const storage=fakeStorage(),options={mapIds:['desk'],agentsPerMap:1,maxStepsPerTick:1,maxMillisecondsPerTick:100,storage,checkpointIntervalTicks:1,engineFactory:eventEngineFactory()};
 const runtime=createWorldDriveQaFleetRuntime(options);
 runtime.tickOnce(1);
 const events=runtime.eventHistory();
 assert.ok(events.some(event=>event.type==='offroad-enter'));
 assert.ok(events.some(event=>event.type==='drift-enter'));
 assert.ok(events.some(event=>event.type==='collision'));
 assert.equal(runtime.snapshot().eventCount,events.length);
 assert.equal(runtime.snapshot().eventPersistence.source,'primary');
 assert.equal(storage.values.has('macro-drift.qa-fleet-events.v1'),true);
 const coverage=runtime.coverageByMap();
 assert.equal(coverage.length,1);
 assert.ok(coverage[0].cells.length>0);
 const exported=JSON.parse(runtime.exportTelemetry());
 assert.equal(exported.events.length,events.length);
 assert.equal(exported.coverage[0].mapId,'desk');
 const resumed=createWorldDriveQaFleetRuntime(options);
 assert.equal(resumed.eventHistory().length,events.length);
 assert.equal(resumed.eventHistory()[0].type,events[0].type);
 assert.equal(resumed.clearCheckpoint().eventsCleared,true);
 assert.equal(storage.values.has('macro-drift.qa-fleet-events.v1'),false);
});

test('QA event history is a bounded rolling ring buffer',()=>{
 const runtime=createWorldDriveQaFleetRuntime({mapIds:['desk'],agentsPerMap:1,maxStepsPerTick:300,maxMillisecondsPerTick:10000,engineFactory:eventEngineFactory()});
 runtime.tickOnce(300);
 const events=runtime.eventHistory();
 assert.equal(events.length,256);
 assert.ok(events[0].sequence>1);
 assert.ok(events.at(-1).sequence>events[0].sequence);
});
