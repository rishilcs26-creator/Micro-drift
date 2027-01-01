import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldScenicStopTerrainPlan} from '../src/openWorldScenicStopTerrain.js';

const stops=[{x:0,z:0,yaw:0,length:30,width:14},{x:100,z:-40,yaw:.7,length:24,width:12}];

test('scenic lookout deck segments and supports conform to sampled terrain',()=>{
 const plan=createOpenWorldScenicStopTerrainPlan({stops,terrainHeightAt:(x,z)=>x*.025+z*.012});
 assert.equal(plan.stops.length,2);
 assert.ok(plan.segmentCount>=10);
 assert.ok(plan.supportCount>plan.segmentCount);
 for(const stop of plan.stops){
  assert.ok(stop.segments.every(segment=>Number.isFinite(segment.deckY)&&segment.deckY>segment.groundY));
  assert.ok(stop.supports.every(support=>support.height>0&&Number.isFinite(support.y)));
 }
 assert.ok(plan.stops[0].segments.at(-1).deckY>plan.stops[0].segments[0].deckY);
});

test('terrain conformance is deterministic and flat ground produces level decks',()=>{
 const flat=createOpenWorldScenicStopTerrainPlan({stops,terrainHeightAt:()=>12});
 const again=createOpenWorldScenicStopTerrainPlan({stops,terrainHeightAt:()=>12});
 assert.deepEqual(flat,again);
 assert.ok(flat.stops.every(stop=>stop.segments.every(segment=>segment.deckY===12.42)));
});

test('non-finite corner samples use a finite local fallback and are counted',()=>{
 const plan=createOpenWorldScenicStopTerrainPlan({stops:stops.slice(0,1),terrainHeightAt:(x,z)=>Math.abs(x)<1?3:NaN});
 assert.ok(plan.invalidTerrainSamples>0);
 assert.ok(plan.stops[0].segments.every(segment=>Number.isFinite(segment.deckY)));
 assert.ok(plan.stops[0].supports.every(support=>Number.isFinite(support.height)));
});

test('invalid terrain settings and stop descriptors are rejected',()=>{
 assert.throws(()=>createOpenWorldScenicStopTerrainPlan({stops}),TypeError);
 assert.throws(()=>createOpenWorldScenicStopTerrainPlan({stops,terrainHeightAt:()=>0,segmentLength:1}),RangeError);
 assert.throws(()=>createOpenWorldScenicStopTerrainPlan({stops:[{x:0,z:0}],terrainHeightAt:()=>0}),RangeError);
});
