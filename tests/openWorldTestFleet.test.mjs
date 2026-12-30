import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTrafficPlan} from '../src/openWorldTraffic.js';
import {createOpenWorldCoveragePlan} from '../src/openWorldCoveragePlan.js';
import {MAPS} from '../src/maps.js';
import {createOpenWorldTestFleet,buildAgentSpatialHash,queryAgentSpatialHash,sampleFleetProgressStall} from '../src/openWorldTestFleet.js';
import {chooseFleetRecoveryWaypoint,segmentSegmentDistance} from '../src/openWorldFleetRecovery.js';
import {readFile} from 'node:fs/promises';

const ribbons=[[[0,0],[0,180],[180,180],[180,0],[0,0]]];
const makePlan=(maxVehicles=4)=>createOpenWorldTrafficPlan(ribbons,{maxVehicles,laneOffset:2.15,seed:41});
const bounds={minX:-30,maxX:220,minZ:-30,maxZ:220,colliders:{segments:[],circles:[]}};


test('fleet step can skip allocating a returned vehicle snapshot for worker-driven updates',()=>{
 const fleet=createOpenWorldTestFleet(makePlan(1),{mapId:'no-snapshot-allocation',maxAgents:1,batchSize:1,initialBatchSize:1});
 const result=fleet.step(.016,{bounds,returnVehicles:false});
 assert.equal(result,undefined);
 assert.equal(fleet.getVehicles().length,1);
 assert.ok(fleet.getReport().processedPhysicsSteps>=1);
});

test('dynamic-agent spatial hash finds nearby neighbours across negative and positive cell boundaries',()=>{
 const entries=[
  {index:0,x:-30.1,z:0,sample:{id:'west'}},
  {index:1,x:-.1,z:0,sample:{id:'edge'}},
  {index:2,x:29.9,z:0,sample:{id:'east'}},
  {index:3,x:300,z:300,sample:{id:'far'}},
  {index:4,x:0,z:0,sample:{id:'self'}}
 ];
 const hash=buildAgentSpatialHash(entries,30);
 const nearby=queryAgentSpatialHash(hash,0,0,{radius:30,excludeIndex:4,maxResults:8});
 assert.deepEqual(nearby.map(v=>v.sample.id),['edge','east']);
 assert.ok(nearby.every(v=>v.index!==4&&v.distanceSq<=900));
});

test('dynamic-agent spatial hash returns the nearest bounded set without duplicate bucket entries',()=>{
 const entries=Array.from({length:200},(_,index)=>({index,x:(index%20)*3,z:Math.floor(index/20)*3,sample:{index}}));
 const hash=buildAgentSpatialHash(entries,30);
 const nearby=queryAgentSpatialHash(hash,15,15,{radius:30,excludeIndex:55,maxResults:8});
 assert.equal(nearby.length,8);
 assert.equal(new Set(nearby.map(v=>v.index)).size,8);
 assert.ok(nearby.every((v,i)=>i===0||nearby[i-1].distanceSq<=v.distanceSq));
 assert.ok(!nearby.some(v=>v.index===55));
});


test('recovery swept-path collision uses exact segment distance for thin crossings and degenerate geometry',()=>{
 const path={x1:0,z1:0,x2:20,z2:0};
 assert.equal(segmentSegmentDistance(path,{x1:10,z1:-.01,x2:10,z2:.01}),0);
 assert.ok(Math.abs(segmentSegmentDistance(path,{x1:0,z1:3,x2:20,z2:3})-3)<1e-9);
 assert.ok(Math.abs(segmentSegmentDistance(path,{x1:25,z1:4,x2:25,z2:4})-Math.sqrt(41))<1e-9);
 assert.equal(segmentSegmentDistance(path,{x1:NaN,z1:0,x2:1,z2:1}),Infinity);
});

test('recovery waypoint planner rejoins the coverage sweep without crossing blocked geometry',()=>{
 const plan={path:[{x:0,z:0,yaw:0,length:100,start:0}]};
 const waypoint=chooseFleetRecoveryWaypoint({x:0,z:0,plan,colliders:{segments:[],circles:[{x:0,z:10,radius:3}]},attempt:0});
 assert.ok(waypoint,'planner should find a lateral recovery route');
 assert.ok(Math.abs(waypoint.offset)>=8,'blocked centreline should be bypassed');
 assert.ok(Number.isFinite(waypoint.x)&&Number.isFinite(waypoint.z));
 assert.ok(waypoint.distance>0&&waypoint.distance<60);
 assert.equal(chooseFleetRecoveryWaypoint({x:0,z:0,plan:{path:[]}}),null);
});

test('recovery planner prefers a flatter local rejoin over a steep terrain shortcut',()=>{
 const plan={path:[{x:0,z:0,yaw:0,length:100,start:0}]};
 const waypoint=chooseFleetRecoveryWaypoint({
  x:0,z:0,plan,colliders:{segments:[],circles:[{x:0,z:10,radius:3}]},
  terrainHeightAt:(x)=>x>2?10:0,surfaceAt:()=> 'grass'
 });
 assert.ok(waypoint,'planner should find a traversable alternate');
 assert.ok(waypoint.offset<0,'the steep eastern slope should be rejected in favour of the flatter western side');
 assert.ok(waypoint.terrainGrade<=1.1);
 assert.ok(Number.isFinite(waypoint.surfacePenalty));
});

test('recovery waypoint planner refuses targets when the local region is fully blocked',()=>{
 const plan={path:[{x:0,z:0,yaw:0,length:100,start:0}]};
 const waypoint=chooseFleetRecoveryWaypoint({x:0,z:0,plan,colliders:{segments:[],circles:[{x:0,z:10,radius:100}]},attempt:0});
 assert.equal(waypoint,null);
});

test('progress-window detector catches long stationary stalls even without sustained throttle',()=>{
 let state=sampleFleetProgressStall({windowSeconds:5,intentSeconds:4.5,distance:.013,stalledSeconds:0});assert.equal(state.stalled,true);assert.equal(state.triggered,false);
 state=sampleFleetProgressStall({windowSeconds:5,intentSeconds:4.5,distance:.02,stalledSeconds:state.stalledSeconds});assert.equal(state.triggered,true);assert.equal(state.stalledSeconds,10);
 assert.equal(sampleFleetProgressStall({windowSeconds:5,intentSeconds:4.5,distance:2,stalledSeconds:5}).stalledSeconds,0);assert.throws(()=>sampleFleetProgressStall({distance:-1}),RangeError);
});

test('stuck QA agents engage physical reverse instead of teleporting ahead',()=>{
 const fleet=createOpenWorldTestFleet(makePlan(1),{mapId:'physical-recovery',maxAgents:1,batchSize:1,initialBatchSize:1,stuckThreshold:.05});
 const agent=fleet.agents[0],initialElapsed=agent.elapsed;
 agent.stuckFor=.049;
 fleet.step(.016,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 assert.equal(agent.recoveryStage,1,'stuck detection should enter reverse recovery');
 fleet.step(.016,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 assert.equal(agent.engine.reverse,true,'the production physics engine should receive reverse input');
 assert.ok(agent.elapsed-initialElapsed<.1,'recovery must not fast-forward the route clock');
 assert.equal(fleet.getReport().incidents.some(e=>e.type==='recovery-start'),true);
 assert.equal(fleet.getReport().unreachableAgents,0);
 assert.ok(fleet.getReport().recoveryEvents>0);
 assert.ok(fleet.getReport().agents[0].recoveryEvents>0);
});

test('successful reverse recovery transitions to a collision-checked route rejoin instead of ending early',()=>{
 const fleet=createOpenWorldTestFleet(makePlan(1),{mapId:'reverse-rejoin',maxAgents:1,batchSize:1,initialBatchSize:1});
 const agent=fleet.agents[0],start=agent.latest;
 agent.recoveryStage=1;agent.recoveryStartX=start.x;agent.recoveryStartZ=start.z;
 agent.engine.reset({x:start.x+3,z:start.z,yaw:start.yaw});
 agent.latest=agent.engine.snapshot();
 fleet.step(.016,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 assert.equal(agent.recoveryStage,2,'reverse progress should lead into route rejoin, not clear recovery');
 assert.ok(agent.recoveryTarget,'a collision-checked local waypoint should be selected');
 assert.ok(fleet.getReport().incidents.some(e=>e.type==='recovery-replan'));
 assert.equal(fleet.getReport().recoverySuccessEvents,0,'reverse distance alone is not a successful route rejoin');
});

test('recovery success is counted only after the agent reaches its local rejoin target',()=>{
 const fleet=createOpenWorldTestFleet(makePlan(1),{mapId:'rejoin-success',maxAgents:1,batchSize:1,initialBatchSize:1});
 const agent=fleet.agents[0],start=agent.latest;
 agent.recoveryStage=2;agent.recoveryTarget={x:start.x+2,z:start.z,yaw:start.yaw};
 fleet.step(.016,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 assert.equal(agent.recoveryStage,0);
 assert.equal(fleet.getReport().recoverySuccessEvents,1);
 assert.ok(fleet.getReport().incidents.some(e=>e.type==='recovery'&&e.result==='rejoined-route'));
});

test('test fleet creates independent physics engines for each planned vehicle',()=>{
 const plan=makePlan(6),fleet=createOpenWorldTestFleet(plan,{mapId:'test-map',maxAgents:6});
 assert.equal(fleet.agents.length,6);
 assert.equal(fleet.getReport().mapId,'test-map');
 assert.equal(new Set(fleet.agents.map(a=>a.engine)).size,6);
 assert.notEqual(fleet.agents[0].engine,fleet.agents[1].engine);
});

test('autonomous cars move and emit bounded finite telemetry',()=>{
 const fleet=createOpenWorldTestFleet(makePlan(),{mapId:'telemetry-map',sampleInterval:.25,sampleCapacity:5});
 const initial=fleet.getVehicles().map(v=>({x:v.x,z:v.z}));
 for(let i=0;i<600;i++)fleet.step(1/60,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 const vehicles=fleet.getVehicles(),report=fleet.getReport();
 assert.equal(vehicles.length,4);
 assert.ok(vehicles.some((v,i)=>Math.hypot(v.x-initial[i].x,v.z-initial[i].z)>4),'at least one autonomous car should travel');
 assert.ok(report.sampleCount<=5,'telemetry buffer must stay bounded');
 assert.ok(report.totalSamples>0);
 assert.ok(report.surfaceStats.some(s=>s.surface==='asphalt'&&s.samples>0));
 const asphalt=report.surfaceStats.find(s=>s.surface==='asphalt');
 assert.ok(Number.isFinite(asphalt.meanSlipAngle)&&Number.isFinite(asphalt.meanWheelSlipRatio));
 assert.ok(asphalt.meanSlipAngle>=0&&asphalt.meanSlipAngle<=Math.PI);
 assert.equal(asphalt.meanSlipAngle,asphalt.meanSlipAngleRadians);assert.equal(asphalt.maxSlipAngle,asphalt.maxSlipAngleRadians);
 assert.ok(asphalt.meanSlipAngleDegrees>=0&&asphalt.meanSlipAngleDegrees<=180);assert.equal(report.units.surfaceStats.meanSlipAngle,'radians');
 assert.ok(Number.isInteger(asphalt.collisionEvents)&&asphalt.collisionEvents>=0);
 assert.ok(Number.isInteger(asphalt.impactEvents)&&asphalt.impactEvents>=0);
 assert.ok(Number.isFinite(report.performance.lastFrameUpdateMs));
 assert.equal(report.coverage.visitCounts.length,report.coverage.totalCells);
 assert.equal(report.coverage.firstVisitSeconds.length,report.coverage.totalCells);
 assert.equal(report.coverage.lastVisitSeconds.length,report.coverage.totalCells);
 assert.ok(report.coverage.visitCounts.some(count=>count>0));
 assert.ok(report.coverage.firstVisitSeconds.some(Number.isFinite));
 assert.ok(report.performance.lastFrameAgentSteps>0);
 assert.ok(report.agents.every(a=>a.finite));
 assert.ok(vehicles.every(v=>[v.x,v.z,v.yaw,v.speed,v.routeDeviation].every(Number.isFinite)));
});

test('time-sliced scheduler advances only its configured batch per frame',()=>{
 const plan=makePlan(4),fleet=createOpenWorldTestFleet(plan,{maxAgents:4,batchSize:1,sampleInterval:.05});
 fleet.step(.005,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 assert.equal(fleet.getReport().processedPhysicsSteps,1);
 fleet.step(.005,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 assert.equal(fleet.getReport().processedPhysicsSteps,2);
});


test('200-agent scheduler scales its batch to keep each physics interval below the engine 100 ms clamp',()=>{
 const plan=makePlan(4).concat(createOpenWorldCoveragePlan({agentCount:196}));
 const fleet=createOpenWorldTestFleet(plan,{maxAgents:200,batchSize:4,sampleInterval:1});
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 assert.equal(fleet.getReport().processedPhysicsSteps,4);
 assert.ok(fleet.getReport().performance.lastFrameAgentSteps<=4);
 assert.ok(fleet.getReport().performance.batchBudget<=4);
 assert.ok(fleet.agents.every(agent=>agent.accumulator<=.1));
});

test('adaptive fleet scheduler estimates marginal probe cost and can reduce to one physics step',()=>{
 let now=0;const clock=()=>{now+=5;return now;};
 const fleet=createOpenWorldTestFleet(makePlan(4),{maxAgents:4,batchSize:4,initialBatchSize:4,frameBudgetMs:2,clock});
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0,frameTimeMs:10});
 assert.equal(fleet.getReport().performance.lastFrameUpdateMs,5);
 assert.equal(fleet.getReport().performance.estimatedAgentStepMs,1.667);
 assert.equal(fleet.getReport().performance.batchBudget,1);
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0,frameTimeMs:10});
 assert.equal(fleet.getReport().performance.batchBudget,1);
});

test('fleet report separates scheduler, physics and returned vehicle snapshot costs',()=>{
 let tick=0;const phaseClock=()=>{tick+=2;return tick;};
 const fleet=createOpenWorldTestFleet(makePlan(2),{maxAgents:2,batchSize:1,initialBatchSize:1,phaseClock});
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 const phases=fleet.getReport().performance.phaseTimings;
 assert.equal(phases.scheduler.lastMs,2);
 assert.equal(phases.physics.lastMs,2);
 assert.equal(phases.vehicleSnapshot.lastMs,2);
 assert.equal(phases.scheduler.meanMs,2);
});

test('a single over-budget probe is reported honestly instead of forcing a second probe',()=>{
 let now=0;const clock=()=>{const value=now;now+=19;return value;};
 const fleet=createOpenWorldTestFleet(makePlan(4),{maxAgents:4,batchSize:8,initialBatchSize:1,frameBudgetMs:2.5,clock});
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0,frameTimeMs:16.7});
 const performance=fleet.getReport().performance;
 assert.equal(performance.lastFrameAgentSteps,1);
 assert.equal(performance.batchBudget,1);
 assert.equal(performance.singleStepOverBudget,true);
 assert.equal(performance.lastFrameUpdateMs,19);
});

test('adaptive fleet scheduler reduces work when total game frame time exceeds target',()=>{
 let now=0;const clock=()=>{now+=.5;return now;};
 const fleet=createOpenWorldTestFleet(makePlan(4),{maxAgents:4,batchSize:4,initialBatchSize:4,frameBudgetMs:10,targetFrameMs:16.7,clock});
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0,frameTimeMs:40});
 const performance=fleet.getReport().performance;
 assert.equal(performance.lastFrameUpdateMs,.5);
 assert.equal(performance.lastFrameTimeMs,40);
 assert.equal(performance.batchBudget,3);
});

test('test cars exercise real static collision geometry and report impacts',()=>{
 const collisionPlan=makePlan(1).map(vehicle=>({...vehicle,phase:0}));
 const fleet=createOpenWorldTestFleet(collisionPlan,{mapId:'collision-map',sampleInterval:.1});
 const wallBounds={...bounds,colliders:{segments:[{x1:-20,z1:18,x2:20,z2:18,radius:.2}],circles:[]}};
 for(let i=0;i<900;i++)fleet.step(1/60,{bounds:wallBounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 const report=fleet.getReport();
 assert.ok(report.collisionEvents>0,'autonomous car should contact the deliberately placed wall: '+JSON.stringify(report.agents));
 assert.ok(report.incidents.some(e=>e.type==='collision'));
});


test('static collision broad phase ignores distant geometry without missing nearby impacts',()=>{
 const plan=makePlan(1).map(vehicle=>({...vehicle,phase:0}));
 const distant=Array.from({length:1200},(_,i)=>({x1:1500+i*3,z1:1500,x2:1502+i*3,z2:1500,radius:.2}));
 const fleet=createOpenWorldTestFleet(plan,{mapId:'spatial-hash-map',sampleInterval:.1});
 const wallBounds={...bounds,colliders:{segments:[...distant,{x1:-20,z1:18,x2:20,z2:18,radius:.2}],circles:Array.from({length:400},(_,i)=>({x:2500+i*4,z:2500,radius:.4}))}};
 for(let i=0;i<900;i++)fleet.step(1/60,{bounds:wallBounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 const report=fleet.getReport();
 assert.ok(report.collisionEvents>0,'indexed nearby wall must still collide');
 assert.ok(report.staticBroadphaseCandidates<report.processedPhysicsSteps*4,'far geometry must not enter the local candidate set');
});

test('all eleven open-world destinations receive 200 map-wide off-road coverage routes',()=>{
 const mapEntries=Object.values(MAPS);
 assert.equal(mapEntries.length,11);
 for(const [index,map] of mapEntries.entries()){
  const plan=createOpenWorldCoveragePlan({halfExtent:5000,agentCount:200,gridColumns:14,lanesPerCell:8,seed:index+2101});
  assert.equal(plan.length,200,map.id+' should receive 200 test agents');
  assert.equal(new Set(plan.slice(0,196).map(v=>v.cellId)).size,196,map.id+' should cover every map grid cell');
  assert.ok(plan.every(v=>v.path.length===64&&v.coverage&&v.laneOffset===0),map.id+' off-road sweep routes');
  assert.ok(Math.min(...plan.flatMap(v=>v.path.map(s=>s.x)))<=-4970);
  assert.ok(Math.max(...plan.flatMap(v=>v.path.map(s=>s.x)))>=4970);
 }
 const fleet=createOpenWorldTestFleet(createOpenWorldCoveragePlan({agentCount:200}),{mapId:'full-map-test',maxAgents:200,batchSize:4,gridColumns:50,gridRows:50});
 assert.equal(fleet.getReport().agentCount,200);
 assert.equal(fleet.getVehicles().length,200);
 assert.equal(fleet.getReport().coverage.totalCells,2500);
 assert.equal(fleet.getReport().coverage.visitCounts.length,2500);
 assert.ok(fleet.getReport().coverage.visitCounts.every(count=>Number.isInteger(count)&&count>=0));
});

test('test fleet rejects invalid settings and safely handles empty routes',()=>{
 assert.throws(()=>createOpenWorldTestFleet([], {maxAgents:201}),/agent limit/);
 const empty=createOpenWorldTestFleet([],{mapId:'empty'});
 assert.equal(empty.step(1/60).length,0);
 assert.equal(empty.getReport().agentCount,0);
});

test('every open-world map runs invisible background QA physics and saves telemetry',async()=>{
 const [main,bot,html,fleetSource]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../src/simBot.js',import.meta.url),'utf8'),
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../src/openWorldTestFleet.js',import.meta.url),'utf8')
 ]);
 assert.match(main,/createOpenWorldCoveragePlan\(\{halfExtent:5000,agentCount:200/);
 assert.match(main,/createOpenWorldTestFleetWorker\(\{/);
 const qaBuildStart=main.indexOf('const trafficPlan=createOpenWorldCoveragePlan');
 const qaBuildEnd=main.indexOf('const windowPlan=',qaBuildStart);
 assert.ok(qaBuildStart>=0&&qaBuildEnd>qaBuildStart,'coverage plan must be built in every open-world map');
 const qaBuild=main.slice(qaBuildStart,qaBuildEnd);
 assert.match(qaBuild,/ambientTraffic=\{plan:trafficPlan\}/);
 assert.doesNotMatch(qaBuild,/InstancedMesh|scene\.add\(/,'background QA agents must never create visible scene objects');
 assert.match(main,/if\(ambientTraffic\?\.body\)/,'traffic rendering path must remain disabled for simulation-only QA');

 assert.match(main,/batchSize:mobileGraphics\?20:40/);
 assert.match(main,/initialBatchSize:mobileGraphics\?8:16/);
 assert.match(main,/frameBudgetMs:mobileGraphics\?2\.5:4\.5/);
 assert.match(main,/targetFrameMs:mobileGraphics\?33:16\.7/);
 assert.match(fleetSource,/sampleFleetAvoidance\(/);
 assert.match(fleetSource,/avoidanceEvents/);
 assert.match(fleetSource,/effectiveThrottle=throttle\*\(avoidance\.speedScale/);
 assert.match(fleetSource,/effectiveBrake=Math\.max\(brake/);
 assert.match(main,/openWorldTestFleet\.step\(dt/);
 assert.match(main,/qa-fleet-phase-cost-telemetry-1/);
 assert.match(main,/openWorldTestFleet\?\.dispose\?\.\(\)/);
 assert.match(main,/OPEN_WORLD_TRAFFIC_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.doesNotMatch(main,/player:\{x:engine\.x,z:engine\.z/);
 assert.match(main,/persistOpenWorldFleetReport\(\)/);
 assert.match(main,/macro-drift\.open-world-fleet-history\.v1/);
 assert.match(main,/getFleetReport:\(\)=>/);
 assert.match(bot,/mapFleet:safe\(getFleetReport,null\)/);
 assert.match(bot,/q==='fleet'/);
 assert.match(bot,/map coverage/);
 assert.match(bot,/coverageHeatmapContext/);
 assert.match(bot,/coverage\.visitCounts/);
 assert.match(bot,/Math\.log1p/);
 assert.match(html,/coverage-grid-200-agent-2/);
 assert.match(html,/qa-fleet-physical-recovery-2/);
 assert.match(html,/qa-fleet-terrain-cost-1/);
 assert.match(bot,/failed recoveries/);
 assert.match(html,/adaptive-fleet-budget-1/);
});

test('game loop passes uncapped wall-clock frame time to QA while physics delta stays capped',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('const rawFrameDelta=clock.getDelta();'));
 assert.ok(main.includes('const dt=Math.min(rawFrameDelta,.05);'));
 assert.ok(main.includes('updateOpenWorldTestFleet(dt,rawFrameDelta*1000)'));
 assert.ok(main.includes('function updateOpenWorldTestFleet(dt,frameTimeMs=dt*1000)'));
 assert.ok(main.includes('terrainHeightAt:sampleOpenWorldGroundHeight,frameTimeMs'));
});
