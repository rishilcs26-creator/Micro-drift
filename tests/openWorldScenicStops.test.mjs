import test from 'node:test';
import assert from 'node:assert/strict';
import {createScenicStopPlan} from '../src/openWorldScenicStops.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';

test('each full-scale destination receives three clear roadside scenic bays',()=>{
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  const plan=createScenicStopPlan({roads:world.roads,districts:world.districts,seed:map.id.length+901});
  assert.equal(plan.count,3);
  assert.equal(plan.stops.length,3);
  for(const stop of plan.stops){
   assert.ok(stop.length>=18&&stop.width>=8);
   assert.ok(Math.hypot(stop.x,stop.z)>=95);
   assert.ok(world.districts.every(d=>Math.hypot(stop.x-d.x,stop.z-d.z)>=66));
  }
 }
});

test('scenic stop placement is deterministic and seed-sensitive',()=>{
 const world=buildOpenWorldGeometry(MAPS.desk);
 const a=createScenicStopPlan({roads:world.roads,districts:world.districts,seed:4});
 const b=createScenicStopPlan({roads:world.roads,districts:world.districts,seed:4});
 const c=createScenicStopPlan({roads:world.roads,districts:world.districts,seed:5});
 assert.deepEqual(a,b);
 assert.notDeepEqual(a.stops.map(s=>[s.x,s.z]),c.stops.map(s=>[s.x,s.z]));
});

test('zero requested scenic stops returns an empty immutable plan',()=>{
 const plan=createScenicStopPlan({roads:[],districts:[],count:0});
 assert.equal(plan.count,0);
 assert.deepEqual(plan.stops,[]);
 assert.ok(Object.isFrozen(plan)&&Object.isFrozen(plan.stops));
});

test('invalid dimensions and malformed collections are rejected safely',()=>{
 assert.throws(()=>createScenicStopPlan({roads:{}}),TypeError);
 assert.throws(()=>createScenicStopPlan({count:9}),RangeError);
 assert.throws(()=>createScenicStopPlan({width:3}),RangeError);
 assert.throws(()=>createScenicStopPlan({length:50}),RangeError);
});
