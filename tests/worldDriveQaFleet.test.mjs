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


test('QA fleet exposes immutable per-agent telemetry without leaking agent state or sample objects',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['ridge','valley'],agentsPerMap:2,maxStepsPerTick:2,cellSize:10,createAgent:({agentIndex})=>({secret:agentIndex}),stepAgent:(state)=>({x:state.secret*12,z:0,yaw:0,speed:state.secret+3,finite:true,offRoad:state.secret===1,collisions:0,errorCode:'not-exported'})});
 fleet.step();
 const telemetry=fleet.agentTelemetry();
 assert.equal(telemetry.length,4);
 assert.deepEqual(telemetry.map(agent=>[agent.globalIndex,agent.mapId,agent.agentIndex]),[[0,'ridge',0],[1,'ridge',1],[2,'valley',0],[3,'valley',1]]);
 assert.equal(telemetry[0].coveredCells,1);
 assert.equal(telemetry[1].offRoadSteps,1);
 assert.deepEqual(telemetry[1].last,{x:12,z:0,yaw:0,speed:4,finite:true,offRoad:true,collisions:0});
 assert.equal('state' in telemetry[0],false);
 assert.equal('errorCode' in telemetry[0].last,false);
 assert.equal(Object.isFrozen(telemetry),true);
 assert.equal(Object.isFrozen(telemetry[0]),true);
 assert.equal(Object.isFrozen(telemetry[0].last),true);
 assert.throws(()=>telemetry[0].last.x=999,TypeError);
 assert.equal(fleet.agentTelemetry()[0].last.x,0);
});

test('QA fleet agent telemetry reports isolated callback failures without exposing thrown objects',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['failure'],agentsPerMap:1,stepAgent:()=>{throw new Error('isolated telemetry failure');}});
 fleet.step();
 const [agent]=fleet.agentTelemetry();
 assert.equal(agent.errors,1);
 assert.deepEqual(agent.last,{error:'isolated telemetry failure'});
});


test('QA fleet direct restore rejects unsafe integers and fractional collisions before callbacks',()=>{
 const base=createWorldDriveQaFleet({mapIds:['safe'],agentsPerMap:2,stepAgent:()=>({finite:true})}).checkpoint();
 let restoreCalls=0;
 const options={mapIds:['safe'],agentsPerMap:2,stepAgent:()=>({}),restoreAgentState:()=>{restoreCalls++;return {}; }};
 const bad=[
  {...base,tick:Number.MAX_SAFE_INTEGER+1},
  {...base,totalSteps:Number.MAX_SAFE_INTEGER+1},
  {...base,totalErrors:Number.MAX_SAFE_INTEGER+1},
  {...base,cursor:Number.MAX_SAFE_INTEGER+1},
  {...base,agents:base.agents.map((agent,i)=>i===0?{...agent,steps:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...base,agents:base.agents.map((agent,i)=>i===0?{...agent,errors:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...base,agents:base.agents.map((agent,i)=>i===0?{...agent,nonFinite:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...base,agents:base.agents.map((agent,i)=>i===0?{...agent,offRoadSteps:Number.MAX_SAFE_INTEGER+1}:agent)},
  {...base,agents:base.agents.map((agent,i)=>i===0?{...agent,collisions:0.5}:agent)},
  {...base,agents:base.agents.map((agent,i)=>i===0?{...agent,collisions:Number.MAX_SAFE_INTEGER+1}:agent)}
 ];
 for(const checkpointData of bad)assert.throws(()=>createWorldDriveQaFleet({...options,checkpointData}),/checkpoint/);
 assert.equal(restoreCalls,0);
});

test('QA fleet direct restore rejects aggregate counter precision overflow before callbacks',()=>{
 const base=createWorldDriveQaFleet({mapIds:['safe'],agentsPerMap:2,stepAgent:()=>({finite:true})}).checkpoint();
 const agents=base.agents.map(agent=>({...agent,steps:Number.MAX_SAFE_INTEGER,errors:0,nonFinite:0,collisions:0,offRoadSteps:0,coverage:[]}));
 let restoreCalls=0;
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['safe'],agentsPerMap:2,stepAgent:()=>({}),restoreAgentState:()=>{restoreCalls++;return {};},checkpointData:{...base,agents,totalSteps:Number.MAX_SAFE_INTEGER,cursor:1}}),/checkpoint/);
 assert.equal(restoreCalls,0);
});


test('QA fleet telemetry safely exposes drift, damage, recovery and route-progress metrics',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['metrics'],agentsPerMap:1,stepAgent:()=>({x:1,z:2,yaw:.2,speed:9,finite:true,offRoad:false,collisions:1,drifting:true,damage:.25,maxDeviation:18,maxSpeed:22,recoveries:2,driftSteps:7,routeProgress:35,routeLength:100})});
 fleet.step();
 const [agent]=fleet.agentTelemetry();
 assert.deepEqual(agent.last,{x:1,z:2,yaw:.2,speed:9,finite:true,offRoad:false,collisions:1,drifting:true,damage:.25,maxDeviation:18,maxSpeed:22,recoveries:2,driftSteps:7,routeProgress:35,routeLength:100});
});


test('world collision telemetry is counted, summarized and checkpointed separately from route collisions',()=>{
 const options={mapIds:['survey'],agentsPerMap:2,maxStepsPerTick:2,stepAgent:({agentIndex})=>({x:agentIndex,z:0,finite:true,collisionSource:agentIndex===0?'rendered-world-static-grid':'route-geometry'})};
 const fleet=createWorldDriveQaFleet(options);fleet.step(2);
 assert.equal(fleet.snapshot().maps[0].worldCollisionSteps,1);assert.equal(fleet.snapshot().maps[0].worldCollisionAgents,1);
 assert.equal(fleet.agentTelemetry()[0].worldCollisionSteps,1);assert.equal(fleet.agentTelemetry()[0].last.collisionSource,'rendered-world-static-grid');
 const restored=createWorldDriveQaFleet({...options,checkpointData:fleet.checkpoint()});
 assert.equal(restored.snapshot().maps[0].worldCollisionSteps,1);assert.equal(restored.agentTelemetry()[0].worldCollisionSteps,1);
});


test('rendered ground-contact survey steps are counted and checkpointed separately from biome estimates',()=>{
 const options={mapIds:['survey'],agentsPerMap:2,maxStepsPerTick:2,stepAgent:({agentIndex})=>({finite:true,terrainSurveySource:agentIndex===0?'rendered-ground-contact':'biome-envelope'})};
 const fleet=createWorldDriveQaFleet(options);fleet.step(2);
 assert.equal(fleet.snapshot().maps[0].renderedTerrainSteps,1);assert.equal(fleet.snapshot().maps[0].renderedTerrainAgents,1);
 assert.equal(fleet.agentTelemetry()[0].renderedTerrainSteps,1);assert.equal(fleet.agentTelemetry()[0].last.terrainSurveySource,'rendered-ground-contact');
 const restored=createWorldDriveQaFleet({...options,checkpointData:fleet.checkpoint()});
 assert.equal(restored.snapshot().maps[0].renderedTerrainSteps,1);assert.equal(restored.agentTelemetry()[0].renderedTerrainSteps,1);
});

test('QA fleet persists distinct road-graph node coverage and exposes it in agent telemetry',()=>{
 const options={mapIds:['road-map'],agentsPerMap:2,maxStepsPerTick:2,stepAgent:({agentIndex})=>({x:agentIndex,z:0,finite:true,roadGraphNodeId:agentIndex===0?'road-map:road:0:0':'road-map:road:1000:0',roadGraphNodeDistance:agentIndex+.25,roadGraphNodeDegree:agentIndex+2})};
 const fleet=createWorldDriveQaFleet(options);fleet.step(2);
 const map=fleet.snapshot().maps[0],agents=fleet.agentTelemetry();
 assert.equal(map.roadGraphNodeCount,2);
 assert.equal(agents[0].roadGraphNodes,1);
 assert.deepEqual(agents[0].last,{x:0,z:0,finite:true,roadGraphNodeId:'road-map:road:0:0',roadGraphNodeDistance:.25,roadGraphNodeDegree:2});
 const restored=createWorldDriveQaFleet({...options,checkpointData:fleet.checkpoint()});
 assert.equal(restored.snapshot().maps[0].roadGraphNodeCount,2);
 assert.equal(restored.agentTelemetry()[1].roadGraphNodes,1);
});



test('road-node coverage is bounded per agent and checkpoint validation enforces the bound',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['bounded'],agentsPerMap:1,maxStepsPerTick:1,stepAgent:(state,{step})=>({finite:true,roadGraphNodeId:'bounded:road:'+step+':0'})});
 for(let i=0;i<48;i++)fleet.step();
 const [agent]=fleet.agentTelemetry();
 assert.equal(agent.roadGraphNodes,32);
 assert.equal(fleet.snapshot().maps[0].roadGraphNodeCount,32);
 const checkpoint=fleet.checkpoint();
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['bounded'],agentsPerMap:1,stepAgent:()=>({}),checkpointData:{...checkpoint,agents:checkpoint.agents.map(saved=>({...saved,coverage:[...saved.coverage,...Array.from({length:33},(_,i)=>'road-node:invalid:'+i)]}))}}),/checkpoint/);
});


test('terrain-survey and spatial coverage are independently bounded and checkpoint-safe',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['coverage-cap'],agentsPerMap:1,maxStepsPerTick:1,cellSize:1,
  stepAgent:(state,{step})=>({x:step*2,z:0,finite:true,terrainSurveyCell:step+':0'})});
 for(let i=0;i<400;i++)fleet.step();
 const [agent]=fleet.agentTelemetry();
 assert.equal(agent.terrainSurveyCells,128);
 assert.equal(agent.coveredCells,384);
 const checkpoint=fleet.checkpoint();
 const restored=createWorldDriveQaFleet({mapIds:['coverage-cap'],agentsPerMap:1,cellSize:1,stepAgent:()=>({}),checkpointData:checkpoint});
 assert.equal(restored.agentTelemetry()[0].terrainSurveyCells,128);
 assert.equal(restored.agentTelemetry()[0].coveredCells,384);
 const tooManyTerrain={...checkpoint,agents:checkpoint.agents.map(saved=>({...saved,coverage:[...saved.coverage,'terrain:999:0']}))};
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['coverage-cap'],agentsPerMap:1,cellSize:1,stepAgent:()=>({}),checkpointData:tooManyTerrain}),/checkpoint/);
 const tooManySpatial={...checkpoint,agents:checkpoint.agents.map(saved=>({...saved,coverage:[...saved.coverage,...Array.from({length:129},(_,i)=>'extra:'+i)]}))};
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['coverage-cap'],agentsPerMap:1,cellSize:1,stepAgent:()=>({}),checkpointData:tooManySpatial}),/checkpoint/);
});


test('terrain surface and landform coverage is normalized, bounded, aggregated and checkpoint-safe',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['terrain-categories'],agentsPerMap:2,maxStepsPerTick:1,cellSize:100,
  stepAgent:(state,{agentIndex,step})=>({x:0,z:0,finite:true,terrainSurfaceAtVehicle:agentIndex===0?' Gravel / Rock ':'sand',terrainLandform:agentIndex===0?'RIVER VALLEY':'Coastal Dune '+(step%20)})});
 for(let i=0;i<40;i++)fleet.step();
 const telemetry=fleet.agentTelemetry();
 assert.equal(telemetry[0].terrainSurfaces,1);
 assert.equal(telemetry[0].terrainLandforms,1);
 assert.equal(telemetry[1].terrainSurfaces,1);
 assert.equal(telemetry[1].terrainLandforms,16);
 const map=fleet.snapshot().maps[0];
 assert.equal(map.terrainSurfaceCount,2);
 assert.equal(map.terrainLandformCount,17);
 const checkpoint=fleet.checkpoint();
 const restored=createWorldDriveQaFleet({mapIds:['terrain-categories'],agentsPerMap:2,stepAgent:()=>({}),checkpointData:checkpoint});
 assert.deepEqual(restored.agentTelemetry().map(a=>[a.terrainSurfaces,a.terrainLandforms]),[[1,1],[1,16]]);
 const overCap={...checkpoint,agents:checkpoint.agents.map((saved,index)=>index? saved:{...saved,coverage:[...saved.coverage,...Array.from({length:16},(_,i)=>'surface:invalid-'+i)]})};
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['terrain-categories'],agentsPerMap:2,stepAgent:()=>({}),checkpointData:overCap}),/checkpoint/);
});

test('wheel-contact surfaces and collision provenance are normalized, bounded, aggregated and checkpoint-safe',()=>{
 const fleet=createWorldDriveQaFleet({mapIds:['contact-audit'],agentsPerMap:2,maxStepsPerTick:1,
  stepAgent:(state,{agentIndex,step})=>({x:agentIndex,z:0,finite:true,
   terrainWheelSurfaces:agentIndex===0?[' Gravel / Rock ','wet asphalt','sand '+(step%20)]:['grass'],
   collisionSource:agentIndex===0?'rendered-world-static-grid':'route geometry '+(step%20)})});
 for(let i=0;i<40;i++)fleet.step();
 const telemetry=fleet.agentTelemetry();
 assert.equal(telemetry[0].terrainWheelSurfaces,16);
 assert.equal(telemetry[1].terrainWheelSurfaces,1);
 assert.equal(telemetry[0].collisionSources,1);
 assert.equal(telemetry[1].collisionSources,16);
 const map=fleet.snapshot().maps[0];
 assert.equal(map.terrainWheelSurfaceCount,17);
 assert.equal(map.collisionSourceCount,17);
 assert.equal(map.routeCoverageCells,1);
 const checkpoint=fleet.checkpoint();
 const restored=createWorldDriveQaFleet({mapIds:['contact-audit'],agentsPerMap:2,stepAgent:()=>({}),checkpointData:checkpoint});
 assert.deepEqual(restored.agentTelemetry().map(a=>[a.terrainWheelSurfaces,a.collisionSources]),[[16,1],[1,16]]);
 const overWheelCap={...checkpoint,agents:checkpoint.agents.map((saved,index)=>index? saved:{...saved,coverage:[...saved.coverage,'wheel-surface:extra']})};
 const overCollisionCap={...checkpoint,agents:checkpoint.agents.map((saved,index)=>index? saved:{...saved,coverage:[...saved.coverage,'collision-source:extra-0','collision-source:extra-1','collision-source:extra-2','collision-source:extra-3','collision-source:extra-4','collision-source:extra-5','collision-source:extra-6','collision-source:extra-7','collision-source:extra-8','collision-source:extra-9','collision-source:extra-10','collision-source:extra-11','collision-source:extra-12','collision-source:extra-13','collision-source:extra-14','collision-source:extra-15']})};
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['contact-audit'],agentsPerMap:2,stepAgent:()=>({}),checkpointData:overWheelCap}),/checkpoint/);
 assert.throws(()=>createWorldDriveQaFleet({mapIds:['contact-audit'],agentsPerMap:2,stepAgent:()=>({}),checkpointData:overCollisionCap}),/checkpoint/);
});

test('wheel-contact telemetry normalizes, deduplicates and bounds reported categories',()=>{
 const values=[' Gravel / Rock ','gravel-rock','Wet Asphalt',...Array.from({length:80},(_,i)=>'surface-category-'+i),'x'.repeat(200)];
 const fleet=createWorldDriveQaFleet({mapIds:['bounded-contact'],agentsPerMap:1,stepAgent:()=>({finite:true,terrainWheelSurfaces:values})});
 fleet.step();
 const last=fleet.agentTelemetry()[0].last.terrainWheelSurfaces;
 assert.equal(last.length,16);
 assert.equal(new Set(last).size,last.length);
 assert.ok(last.every(value=>value.length<=48&&/^[a-z0-9._-]+$/.test(value)));
 const checkpoint=fleet.checkpoint();
 assert.equal(checkpoint.agents[0].coverage.filter(value=>value.startsWith('wheel-surface:')).length,16);
 const restored=createWorldDriveQaFleet({mapIds:['bounded-contact'],agentsPerMap:1,stepAgent:()=>({}),checkpointData:checkpoint});
 assert.equal(restored.agentTelemetry()[0].terrainWheelSurfaces,16);
});


test('wheel-contact telemetry normalizes and bounds raw per-step reports before exposing diagnostics',()=>{
 const oversized=[' Gravel / Rock ',' GRAVEL / ROCK ','Wet Asphalt','X'.repeat(100),null,{},...Array.from({length:1000},(_,i)=>'surface-'+i)];
 const fleet=createWorldDriveQaFleet({mapIds:['bounded-contact'],agentsPerMap:1,stepAgent:()=>({finite:true,collisionSource:'  Rendered World Static Grid  '+'X'.repeat(100),terrainWheelSurfaces:oversized})});
 fleet.step();
 const [agent]=fleet.agentTelemetry();
 assert.equal(agent.terrainWheelSurfaces,16);
 assert.deepEqual(agent.last.terrainWheelSurfaces.slice(0,3),['gravel-/-rock','wet-asphalt','xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx']);
 assert.equal(agent.last.terrainWheelSurfaces.length,16);
 assert.equal(agent.last.collisionSource,'rendered-world-static-grid-xxxxxxxxxxxxxxxxxxxxx');
 assert.equal(fleet.snapshot().maps[0].terrainWheelSurfaceCount,16);
 assert.equal(fleet.checkpoint().agents[0].coverage.filter(value=>value.startsWith('wheel-surface:')).length,16);
});

test('wheel-contact telemetry bounds pathological duplicate reports without scanning the full callback array',()=>{
 const reports=Array.from({length:10000},(_,i)=>i<64?' gravel ':'ignored-'+i);
 const fleet=createWorldDriveQaFleet({mapIds:['duplicate-contact'],agentsPerMap:1,stepAgent:()=>({finite:true,terrainWheelSurfaces:reports})});
 fleet.step();
 const [agent]=fleet.agentTelemetry();
 assert.deepEqual(agent.last.terrainWheelSurfaces,['gravel']);
 assert.equal(agent.terrainWheelSurfaces,1);
});
