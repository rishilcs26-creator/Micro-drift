import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../src/maps.js';
import {createWorldDriveQaFleet} from '../src/worldDriveQaFleet.js';

test('QA fleet provisions 200 isolated agent slots for every authored destination',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:Object.keys(MAPS),agentsPerMap:200,stepAgent:()=>({finite:true})});
 const snapshot=fleet.snapshot();
 assert.equal(snapshot.mapCount,11);
 assert.equal(snapshot.agentsPerMap,200);
 assert.equal(snapshot.agentCount,2200);
 assert.deepEqual(snapshot.maps.map(map=>map.agents),Array(11).fill(200));
 assert.equal(snapshot.totalSteps,0);
});

test('QA fleet enforces a per-tick budget and round-robins agents fairly',()=>{
 const visited=[];
 const fleet=createWorldDriveQaFleet({mapIds:['a','b'],agentsPerMap:3,maxStepsPerTick:2,stepAgent:(state,context)=>{visited.push([state.mapId,state.agentIndex,context.globalIndex,context.tick]);return {x:state.agentIndex,z:context.tick,finite:true};}});
 assert.equal(fleet.step().processed,2);
 assert.equal(fleet.step().processed,2);
 assert.equal(fleet.step().processed,2);
 assert.equal(visited.length,6);
 assert.deepEqual(visited.map(x=>x.slice(0,2)),[['a',0],['a',1],['a',2],['b',0],['b',1],['b',2]]);
 assert.deepEqual(visited.map(x=>x[2]),[0,1,2,3,4,5]);
 const snapshot=fleet.snapshot();
 assert.equal(snapshot.totalSteps,6);
 assert.equal(snapshot.maps.every(map=>map.agentsStepped===3),true);
 assert.equal(snapshot.maps.every(map=>map.maxAgentSteps-map.minAgentSteps<=1),true);
});

test('QA fleet records off-road, collision, spatial coverage and non-finite telemetry',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['ridge'],agentsPerMap:2,maxStepsPerTick:2,cellSize:10,stepAgent:({agentIndex})=>({x:agentIndex*12,z:0,yaw:0,speed:5,collisions:agentIndex,offRoad:agentIndex===1,finite:agentIndex===0})});
 fleet.step();
 const map=fleet.snapshot().maps[0];
 assert.equal(map.steps,2);
 assert.equal(map.collisions,1);
 assert.equal(map.offRoadSteps,1);
 assert.equal(map.coveredCells,2);
 assert.equal(map.nonFinite,1);
});

test('QA fleet contains callback failures and continues scheduling other agents',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['a'],agentsPerMap:3,maxStepsPerTick:2,stepAgent:({agentIndex})=>{if(agentIndex===0)throw new Error('isolated failure');return {x:1,z:2,finite:true};}});
 const first=fleet.step(),second=fleet.step(1);
 assert.equal(first.processed,2);
 assert.equal(second.processed,1);
 const snapshot=fleet.snapshot();
 assert.equal(snapshot.totalErrors,1);
 assert.equal(snapshot.maps[0].errors,1);
 assert.equal(snapshot.maps[0].agentsStepped,3);
});

test('QA fleet checkpoint restores cursor, telemetry, coverage and injected agent state',()=>{
 const options={mapIds:['a','b'],agentsPerMap:2,maxStepsPerTick:2,createAgent:({mapId,agentIndex})=>({mapId,agentIndex,position:0}),stepAgent:(state)=>{state.position++;return {x:state.position*10,z:0,finite:true,offRoad:state.position===2};},serializeAgentState:state=>({position:state.position}),restoreAgentState:({mapId,agentIndex,checkpointState})=>({mapId,agentIndex,position:checkpointState.position})};
 const first=createWorldDriveQaFleet(options);
 first.step();
 const saved=first.checkpoint();
 const restored=createWorldDriveQaFleet({...options,checkpointData:saved});
 assert.deepEqual(restored.snapshot(),first.snapshot());
 restored.step();
 assert.equal(restored.snapshot().totalSteps,4);
 assert.equal(restored.snapshot().nextAgent,0);
 assert.equal(restored.snapshot().maps[0].coveredCells,1);
});

test('QA fleet rejects checkpoints from a different destination or agent layout',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['a'],agentsPerMap:2,stepAgent:()=>({})});
 const saved=fleet.checkpoint();
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['b'],agentsPerMap:2,stepAgent:()=>({}),checkpointData:saved}),/checkpoint does not match/);
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['a'],agentsPerMap:3,stepAgent:()=>({}),checkpointData:saved}),/checkpoint does not match/);
});


test('QA fleet stops between agents when its injected wall-time budget is exhausted',()=>{
 let clock=0;
 const fleet=createWorldDriveQaFleet({mapIds:['time'],agentsPerMap:8,maxStepsPerTick:8,maxMillisecondsPerTick:5,now:()=>clock,stepAgent:()=>{clock+=3;return {finite:true};}});
 const result=fleet.step();
 assert.equal(result.processed,2,'each indivisible agent callback completes before the next deadline check');
 assert.equal(result.elapsedMs,6);
 assert.equal(result.timeBudgetMs,5);
 assert.equal(result.timeBudgetExceeded,true,'report soft-budget overrun caused by one complete callback');
 assert.equal(fleet.snapshot().totalSteps,2);
 assert.equal(fleet.snapshot().nextAgent,2);
});

test('QA fleet wall-time budget remains optional and validates its clock contract',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['unlimited'],agentsPerMap:3,maxStepsPerTick:2,stepAgent:()=>({finite:true})});
 assert.equal(fleet.step().processed,2);
 assert.equal(fleet.snapshot().maxMillisecondsPerTick,Infinity);
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['bad'],stepAgent:()=>({}),maxMillisecondsPerTick:0}),RangeError);
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['bad'],stepAgent:()=>({}),maxMillisecondsPerTick:NaN}),RangeError);
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['bad'],stepAgent:()=>({}),now:1}),/clock must be a function/);
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['bad'],stepAgent:()=>({}),maxMillisecondsPerTick:1,now:()=>NaN}).step(),/finite timestamp/);
});

test('QA fleet rejects direct checkpoints with impossible telemetry before restoring any agent',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['safe'],agentsPerMap:2,stepAgent:()=>({finite:true})});
 const checkpoint=fleet.checkpoint();
 let restoreCalls=0;
 const options={mapIds:['safe'],agentsPerMap:2,stepAgent:()=>({}),restoreAgentState:()=>{restoreCalls++;return {};}};
 const invalid=[
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,errors:1}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,nonFinite:1}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,offRoadSteps:1}:agent)},
  {...checkpoint,agents:checkpoint.agents.map((agent,index)=>index===0?{...agent,coverage:['a','a']}:agent)},
  {...checkpoint,totalSteps:1},
  {...checkpoint,cursor:1}
 ];
 for(const checkpointData of invalid)assert.throws(()=>createWorldDriveQaFleet({...options,checkpointData}),/checkpoint/);
 assert.equal(restoreCalls,0,'invalid checkpoints must be rejected before invoking restore callbacks');
});

test('QA fleet direct checkpoint validation preserves valid saved progress',()=>{
 const options={mapIds:['safe'],agentsPerMap:2,stepAgent:()=>({x:1,z:2,finite:true})};
 const first=createWorldDriveQaFleet(options);
 first.step();
 const restored=createWorldDriveQaFleet({...options,checkpointData:first.checkpoint()});
 assert.deepEqual(restored.snapshot(),first.snapshot());
});
