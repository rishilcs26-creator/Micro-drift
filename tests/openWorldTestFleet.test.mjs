import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTrafficPlan} from '../src/openWorldTraffic.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {createOpenWorldTestFleet} from '../src/openWorldTestFleet.js';
import {readFile} from 'node:fs/promises';

const ribbons=[[[0,0],[0,180],[180,180],[180,0],[0,0]]];
const makePlan=(maxVehicles=4)=>createOpenWorldTrafficPlan(ribbons,{maxVehicles,laneOffset:2.15,seed:41});
const bounds={minX:-30,maxX:220,minZ:-30,maxZ:220,colliders:{segments:[],circles:[]}};

test('test fleet creates independent physics engines for each planned traffic vehicle',()=>{
 const plan=makePlan(6),fleet=createOpenWorldTestFleet(plan,{mapId:'test-map',maxAgents:6});
 assert.equal(fleet.agents.length,6);
 assert.equal(fleet.getReport().mapId,'test-map');
 assert.equal(new Set(fleet.agents.map(a=>a.engine)).size,6);
 assert.notEqual(fleet.agents[0].engine,fleet.agents[1].engine);
});

test('autonomous cars move on the generated road ribbon and emit bounded finite telemetry',()=>{
 const fleet=createOpenWorldTestFleet(makePlan(),{mapId:'telemetry-map',sampleInterval:.25,sampleCapacity:5});
 const initial=fleet.getVehicles().map(v=>({x:v.x,z:v.z}));
 for(let i=0;i<600;i++)fleet.step(1/60,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 const vehicles=fleet.getVehicles(),report=fleet.getReport();
 assert.equal(vehicles.length,4);
 assert.ok(vehicles.some((v,i)=>Math.hypot(v.x-initial[i].x,v.z-initial[i].z)>4),'at least one autonomous car should travel');
 assert.ok(report.sampleCount<=5,'telemetry buffer must stay bounded');
 assert.ok(report.sampleCount>0);
 assert.ok(report.agents.every(a=>a.finite));
 assert.ok(vehicles.every(v=>[v.x,v.z,v.yaw,v.speed,v.routeDeviation].every(Number.isFinite)));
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

test('all eleven open-world destinations receive eight autonomous physics test cars',()=>{
 const mapEntries=Object.values(MAPS);
 assert.equal(mapEntries.length,11);
 for(const [index,map] of mapEntries.entries()){
  const layout=buildOpenWorldGeometry(map);
  const plan=createOpenWorldTrafficPlan(layout.ribbons,{maxVehicles:8,laneOffset:2.15,seed:index+2101});
  assert.equal(plan.length,8,map.id+' should receive eight test cars');
  const fleet=createOpenWorldTestFleet(plan,{mapId:map.id,maxAgents:8});
  assert.equal(fleet.getReport().agentCount,8,map.id+' fleet count');
  const vehicles=fleet.step(1/60,{bounds,surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
  assert.equal(vehicles.length,8,map.id+' live physics vehicles');
  assert.ok(vehicles.every(v=>[v.x,v.z,v.yaw,v.speed].every(Number.isFinite)),map.id+' finite starting state');
 }
});

test('test fleet rejects invalid settings and safely handles empty routes',()=>{
 assert.throws(()=>createOpenWorldTestFleet([], {maxAgents:11}),/agent limit/);
 const empty=createOpenWorldTestFleet([],{mapId:'empty'});
 assert.equal(empty.step(1/60).length,0);
 assert.equal(empty.getReport().agentCount,0);
});

test('every open-world map wires the autonomous fleet into real physics, traffic rendering and saved QA telemetry',async()=>{
 const [main,bot]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../src/simBot.js',import.meta.url),'utf8')
 ]);
 assert.match(main,/createOpenWorldTestFleet\(ambientTraffic\.plan/);
 assert.match(main,/openWorldTestFleet\.step\(dt/);
 assert.match(main,/OPEN_WORLD_TRAFFIC_COLLIDERS=createOpenWorldTrafficColliders\(samples\)/);
 assert.match(main,/persistOpenWorldFleetReport\(\)/);
 assert.match(main,/macro-drift\.open-world-fleet-history\.v1/);
 assert.match(main,/getFleetReport:\(\)=>/);
 assert.match(bot,/mapFleet:safe\(getFleetReport,null\)/);
 assert.match(bot,/q==='fleet'/);
 assert.match(bot,/MAP TEST FLEET TELEMETRY/);
});
