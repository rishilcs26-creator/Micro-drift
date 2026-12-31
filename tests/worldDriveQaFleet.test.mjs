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
 const fleet=createWorldDriveQaFleet({mapIds:['a','b'],agentsPerMap:3,maxStepsPerTick:2,stepAgent:(state,context)=>{visited.push([state.mapId,state.agentIndex,context.tick]);return {x:state.agentIndex,z:context.tick,finite:true};}});
 assert.equal(fleet.step().processed,2);
 assert.equal(fleet.step().processed,2);
 assert.equal(fleet.step().processed,2);
 assert.equal(visited.length,6);
 assert.deepEqual(visited.map(x=>x.slice(0,2)),[['a',0],['a',1],['a',2],['b',0],['b',1],['b',2]]);
 const snapshot=fleet.snapshot();
 assert.equal(snapshot.totalSteps,6);
 assert.equal(snapshot.maps.every(map=>map.agentsStepped===3),true);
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
