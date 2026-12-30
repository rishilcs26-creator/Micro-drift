import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTrafficPlan} from '../src/openWorldTraffic.js';
import {createOpenWorldCoveragePlan} from '../src/openWorldCoveragePlan.js';
import {MAPS} from '../src/maps.js';
import {createOpenWorldTestFleet} from '../src/openWorldTestFleet.js';
import {readFile} from 'node:fs/promises';

const ribbons=[[[0,0],[0,180],[180,180],[180,0],[0,0]]];
const makePlan=(maxVehicles=4)=>createOpenWorldTrafficPlan(ribbons,{maxVehicles,laneOffset:2.15,seed:41});
const bounds={minX:-30,maxX:220,minZ:-30,maxZ:220,colliders:{segments:[],circles:[]}};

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
 assert.ok(Number.isFinite(report.performance.lastFrameUpdateMs));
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
});

test('test fleet rejects invalid settings and safely handles empty routes',()=>{
 assert.throws(()=>createOpenWorldTestFleet([], {maxAgents:201}),/agent limit/);
 const empty=createOpenWorldTestFleet([],{mapId:'empty'});
 assert.equal(empty.step(1/60).length,0);
 assert.equal(empty.getReport().agentCount,0);
});

test('every open-world map wires coverage agents into physics, traffic rendering and saved QA telemetry',async()=>{
 const [main,bot,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../src/simBot.js',import.meta.url),'utf8'),
  readFile(new URL('../index.html',import.meta.url),'utf8')
 ]);
 assert.match(main,/createOpenWorldCoveragePlan\(\{halfExtent:5000,agentCount:200/);
 assert.match(main,/createOpenWorldTestFleet\(ambientTraffic\.plan/);
 assert.match(main,/batchSize:mobileGraphics\?20:40/);
 assert.match(main,/initialBatchSize:mobileGraphics\?4:8/);
 assert.match(main,/frameBudgetMs:mobileGraphics\?2\.5:4\.5/);
 assert.match(main,/openWorldTestFleet\.step\(dt/);
 assert.match(main,/OPEN_WORLD_TRAFFIC_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.doesNotMatch(main,/player:\{x:engine\.x,z:engine\.z/);
 assert.match(main,/persistOpenWorldFleetReport\(\)/);
 assert.match(main,/macro-drift\.open-world-fleet-history\.v1/);
 assert.match(main,/getFleetReport:\(\)=>/);
 assert.match(bot,/mapFleet:safe\(getFleetReport,null\)/);
 assert.match(bot,/q==='fleet'/);
 assert.match(bot,/map coverage/);
 assert.match(html,/coverage-grid-200-agent-2/);
});

test('adaptive fleet scheduler lowers its batch when measured frame cost exceeds budget',()=>{
 let now=0;
 const clock=()=>{now+=5;return now;};
 const fleet=createOpenWorldTestFleet(makePlan(4),{maxAgents:4,batchSize:4,initialBatchSize:4,frameBudgetMs:2,clock});
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0,frameTimeMs:10});
 assert.equal(fleet.getReport().performance.lastFrameUpdateMs,5);
 assert.equal(fleet.getReport().performance.batchBudget,3);
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0,frameTimeMs:10});
 assert.equal(fleet.getReport().performance.batchBudget,2);
});

test('fleet reduces its workload when whole-game frame time is over target even if its own cost is low',()=>{
 let now=0;
 const clock=()=>{now+=.5;return now;};
 const fleet=createOpenWorldTestFleet(makePlan(4),{maxAgents:4,batchSize:4,initialBatchSize:4,frameBudgetMs:10,targetFrameMs:16.7,clock});
 fleet.step(.05,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0,frameTimeMs:40});
 const performance=fleet.getReport().performance;
 assert.equal(performance.lastFrameUpdateMs,.5);
 assert.equal(performance.lastFrameTimeMs,40);
 assert.equal(performance.batchBudget,3);
});
