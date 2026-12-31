import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../src/maps.js';
import {createWorldDriveQaFleetRuntime} from '../src/worldDriveQaFleetRuntime.js';
import {createCollisionSpatialGrid,createCollisionSpatialGridQueryView,forEachNearbyCollision} from '../src/collisionSpatialGrid.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const runtimeSource=readFileSync(new URL('../src/worldDriveQaFleetRuntime.js',import.meta.url),'utf8');

function fakeStorage(){
 const values=new Map();
 return {values,getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
}
function fakeEngineFactory(){
 return ()=>{
  const engine={
   lastControls:null,
   config:{maxSteerAngle:.55},x:0,z:0,yaw:0,speed:0,vx:0,vz:0,distance:0,collisionCount:0,damage:0,rpm:1000,drifting:false,
   reset({x=0,z=0,yaw=0}={}){this.x=x;this.z=z;this.yaw=yaw;this.speed=0;this.vx=0;this.vz=0;this.distance=0;this.collisionCount=0;this.damage=0;return this;},
   step(dt,controls){this.lastControls=controls;this.speed=Math.min(8,this.speed+controls.throttle*dt*4);this.yaw+=controls.steer*dt*.1;this.vx=Math.sin(this.yaw)*this.speed;this.vz=Math.cos(this.yaw)*this.speed;this.x+=this.vx*dt;this.z+=this.vz*dt;this.distance+=this.speed*dt;return {x:this.x,z:this.z,yaw:this.yaw,speed:this.speed,rpm:1000,drifting:false};}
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


test('full-world biome survey samples all 1,681 deterministic terrain cells across the 10 km envelope',()=>{
 const runtime=createWorldDriveQaFleetRuntime({mapIds:['desk'],agentsPerMap:200,maxStepsPerTick:200,maxMillisecondsPerTick:1000,engineFactory:fakeEngineFactory()});
 for(let pass=0;pass<9;pass++)runtime.tickOnce(200);
 const map=runtime.snapshot().maps[0];
 assert.equal(map.terrainSurveyCells,1681);
 assert.equal(map.routeCoverageCells>0,true);
 const agents=runtime.agentTelemetry();
 assert.equal(agents.every(agent=>agent.last?.terrainSurveyCount===1681),true);
 assert.equal(agents.every(agent=>Number.isFinite(agent.last?.terrainSlopeEstimate)&&typeof agent.last?.terrainSurface==='string'),true);
});


test('QA fleet applies each destination terrain surface sampler to isolated vehicle physics',()=>{
 const mapIds=Object.keys(MAPS),engines=[];
 const runtime=createWorldDriveQaFleetRuntime({mapIds,agentsPerMap:1,maxStepsPerTick:mapIds.length,maxMillisecondsPerTick:1000,engineFactory:()=>{const engine=fakeEngineFactory()();engines.push(engine);return engine;}});
 const result=runtime.tickOnce(mapIds.length);
 assert.equal(result.processed,mapIds.length);
 assert.equal(engines.length,mapIds.length);
 for(let i=0;i<mapIds.length;i++){
  const controls=engines[i].lastControls;
  assert.equal(controls.surface,MAPS[mapIds[i]].offroad,mapIds[i]+' fallback surface');
  assert.equal(typeof controls.surfaceAt,'function',mapIds[i]+' spatial surface sampler');
  assert.ok(['asphalt','concrete','grass','dirt','gravel','rock','sand','mud','snow','ice','wetAsphalt'].includes(controls.surfaceAt(0,0)),mapIds[i]+' must resolve a valid engine surface');
 }
 const telemetry=runtime.agentTelemetry();
 assert.equal(telemetry.length,mapIds.length);
 assert.ok(telemetry.every(agent=>agent.errors===0&&typeof agent.last?.terrainSurfaceAtVehicle==='string'));
 assert.ok(telemetry.every(agent=>Number.isSafeInteger(agent.last?.terrainWheelSurfaceCount)));
});


test('active-map QA agents use an isolated query cursor over the rendered world collider grid',()=>{
 let observed=null;
 const routeSegment={x1:-10,z1:0,x2:10,z2:0,radius:.1},routeCircle={x:0,z:8,radius:.2};
 const worldSegment={x1:30,z1:0,x2:40,z2:0,radius:.3},worldCircle={x:50,z:0,radius:.4};
 const grid=createCollisionSpatialGrid({segments:[worldSegment],circles:[worldCircle]}),qaGrid=createCollisionSpatialGridQueryView(grid);
 const engineFactory=()=>{const engine=fakeEngineFactory()(),step=engine.step;engine.step=function(dt,controls,bounds){observed=bounds.colliders;if(bounds.colliders.spatialGrid)forEachNearbyCollision(bounds.colliders.spatialGrid,0,0,()=>{});return step.call(this,dt,controls,bounds);};return engine;};
 const runtime=createWorldDriveQaFleetRuntime({mapIds:['desk'],agentsPerMap:1,maxStepsPerTick:1,maxMillisecondsPerTick:1000,engineFactory,contextFactory:()=>({map:MAPS.desk,routes:[{sourceIndex:0,kind:'test-route',width:7,segments:[{a:[0,0],b:[100,0],start:0,length:100}],totalLength:100,pointAt:d=>[d%100,0],recoveryRoute:[[0,0],[100,0]]}],bounds:{colliders:{segments:[routeSegment],circles:[routeCircle]}},survey:{sampleCount:1,sample:()=>({cell:'0:0',index:0,x:0,z:0,heightEstimate:0,gradeEstimate:0,surface:'grass'})},landform:'test',surfaceAt:()=> 'grass'})});
 runtime.setMapCollisionQuery('desk',{spatialGrid:qaGrid,dynamicSegments:[worldSegment],dynamicCircles:[worldCircle]});runtime.tickOnce(1);
 assert.equal(observed.spatialGrid,qaGrid);assert.deepEqual(observed.dynamicSegments,[routeSegment,worldSegment]);assert.deepEqual(observed.dynamicCircles,[routeCircle,worldCircle]);
 assert.equal(runtime.agentTelemetry()[0].last.collisionSource,'rendered-world-static-grid');assert.equal(runtime.snapshot().maps[0].worldCollisionSteps,1);
 assert.equal(qaGrid.queryEpoch>0,true);assert.equal(grid.queryEpoch,0,'QA query cursor must not mutate the player grid epoch');
 assert.equal(runtime.clearMapCollisionQueries(),1);runtime.tickOnce(1);
 assert.equal(observed.spatialGrid,undefined);assert.deepEqual(observed.segments,[routeSegment]);assert.deepEqual(observed.circles,[routeCircle]);assert.equal(runtime.agentTelemetry()[0].last.collisionSource,'route-geometry');
 assert.throws(()=>runtime.setMapCollisionQuery('unknown',{spatialGrid:qaGrid}),/fleet/);
});

test('production runtime clears stale map grids and binds the selected open-world static grid to QA',()=>{
 assert.match(main,/qaFleetRuntime\?\.clearMapCollisionQueries\(\)/);
 assert.match(main,/createCollisionSpatialGridQueryView\(OPEN_WORLD_COLLISION_QUERY\.spatialGrid\)/);
 assert.match(main,/qaFleetRuntime\?\.setMapCollisionQuery\(map\.id/);
});


test('active-map QA survey and vehicle physics use exact rendered height and tyre-contact callbacks and clear safely',()=>{
 const engines=[],heightAt=(x,z)=>x*.001+z*.002,groundContactHeightAt=(x,z)=>x*.001+z*.002+.25;
 const runtime=createWorldDriveQaFleetRuntime({mapIds:['desk'],agentsPerMap:1,maxStepsPerTick:1,maxMillisecondsPerTick:1000,engineFactory:()=>{const engine=fakeEngineFactory()();engines.push(engine);return engine;}});
 runtime.setMapTerrainSampler('desk',{heightAt,groundContactHeightAt,surfaceAt:()=> 'mud'});
 runtime.tickOnce(1);
 let last=runtime.agentTelemetry()[0].last,controls=engines[0].lastControls;
 assert.equal(last.terrainSurveySource,'rendered-ground-contact');assert.equal(last.terrainBiomeHeightEstimate,-15);assert.equal(last.terrainGroundContactHeightEstimate,-14.75);assert.equal(last.terrainSurface,'mud');
 assert.equal(controls.terrainHeightAt,groundContactHeightAt);assert.equal(controls.terrainGradeAt,heightAt);
 assert.equal(last.terrainMacroHeightAtVehicle,heightAt(last.x,last.z));
 assert.equal(last.terrainGroundContactHeightAtVehicle,groundContactHeightAt(last.x,last.z));
 assert.equal(last.terrainGroundContactOffsetAtVehicle,.25);
 assert.equal(runtime.clearMapTerrainSamplers(),1);runtime.tickOnce(1);
 last=runtime.agentTelemetry()[0].last;controls=engines[0].lastControls;
 assert.equal(last.terrainSurveySource,'biome-envelope');assert.equal(controls.terrainHeightAt,undefined);assert.equal(controls.terrainGradeAt,undefined);
 assert.throws(()=>runtime.setMapTerrainSampler('unknown',{heightAt:()=>0,surfaceAt:()=> 'grass'}),/fleet/);
});

test('production runtime binds and clears the exact selected-map ground-contact samplers',()=>{
 assert.match(main,/qaFleetRuntime\?\.clearMapTerrainSamplers\(\)/);
 assert.match(main,/qaFleetRuntime\?\.setMapTerrainSampler\(map\.id,\{heightAt:openWorldTerrainHeightSampler,groundContactHeightAt:sampleOpenWorldGroundHeight,surfaceAt\}\)/);
 assert.match(runtimeSource,/worldDriveQaSurvey\.js\?v=build-573-worldwide-terrain-survey-1&build-583-rendered-ground-survey-1/);
});


test('production QA runtime follows generated ribbons while retaining collision and rendered-ground probes',()=>{
 assert.ok(runtimeSource.includes('createWorldDriveQaRoutePlans(layout.ribbons)'));
 assert.ok(runtimeSource.includes('getWorldDriveQaRouteForAgent(routes,agentIndex)'));
 assert.ok(runtimeSource.includes('routeKind:route.kind'));
 assert.ok(runtimeSource.includes('routeWidth:route.width'));
 assert.ok(runtimeSource.includes("collisionSource=mapCollisionQueries.has(mapId)?'rendered-world-static-grid':'route-geometry'"));
 assert.ok(runtimeSource.includes("heightSourceAt:()=>getTerrainSampler()?'rendered-ground-contact':'biome-envelope'"));
 assert.ok(runtimeSource.includes('nearestRouteRecoveryPose(route.recoveryRoute'));
 assert.ok(runtimeSource.includes('terrainHeightAt:terrainSampler?.groundContactHeightAt'));
 assert.ok(runtimeSource.includes('terrainGradeAt:terrainSampler?.heightAt'));
});

test('fleet telemetry preserves route identity alongside live collision and ground-contact counters',()=>{
 const fleet=readFileSync(new URL('../src/worldDriveQaFleet.js',import.meta.url),'utf8');
 assert.ok(fleet.includes("...(Number.isSafeInteger(sample.routeIndex)?{routeIndex:sample.routeIndex}:{})"));
 assert.ok(fleet.includes("...(typeof sample.routeKind==='string'?{routeKind:sample.routeKind}:{})"));
 assert.ok(fleet.includes("...(Number.isFinite(sample.routeWidth)?{routeWidth:sample.routeWidth}:{})"));
 assert.ok(fleet.includes('worldCollisionSteps'));
 assert.ok(fleet.includes('renderedTerrainSteps'));
 assert.ok(fleet.includes('terrainMacroHeightAtVehicle'));
});

test('200-agent destination swarm traverses generated ribbons including remote scenic routes',()=>{
 const runtime=createWorldDriveQaFleetRuntime({mapIds:['desk'],agentsPerMap:200,maxStepsPerTick:200,maxMillisecondsPerTick:1000,engineFactory:fakeEngineFactory()});
 const result=runtime.tickOnce(200);assert.equal(result.processed,200);
 const agents=runtime.agentTelemetry();
 assert.equal(agents.every(agent=>agent.errors===0&&agent.nonFinite===0),true);
 assert.equal(agents.every(agent=>Number.isSafeInteger(agent.last?.routeIndex)&&typeof agent.last?.routeKind==='string'&&agent.last?.routeWidth>0),true);
 assert.ok(new Set(agents.map(agent=>agent.last.routeIndex)).size>1);
 assert.ok(agents.some(agent=>agent.last.routeKind==='remote-scenic-trail'));
 assert.ok(agents.some(agent=>agent.last.routeKind==='remote-highland-loop'));
});

test('QA checkpoint preserves assigned generated ribbon identity across sessions',()=>{
 const storage=fakeStorage(),options={mapIds:['desk'],agentsPerMap:1,maxStepsPerTick:1,maxMillisecondsPerTick:1000,storage,checkpointIntervalTicks:1,engineFactory:fakeEngineFactory()};
 const first=createWorldDriveQaFleetRuntime(options);first.tickOnce(1);
 const saved=first.checkpoint().agents[0].state;
 assert.ok(Number.isSafeInteger(saved.routeIndex));
 const resumed=createWorldDriveQaFleetRuntime(options);
 assert.equal(resumed.checkpoint().agents[0].state.routeIndex,saved.routeIndex);
 resumed.tickOnce(1);
 assert.equal(resumed.agentTelemetry()[0].last.routeIndex,saved.routeIndex);
});
