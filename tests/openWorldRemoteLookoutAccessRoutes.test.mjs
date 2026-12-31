import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRemoteLookoutAccessRoutes} from '../src/openWorldRemoteLookoutAccessRoutes.js';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';

test('each remote lookout has one connected drivable route from its trail centreline to its deck',()=>{
 const world=buildOpenWorldGeometry(MAPS.desk);
 const stops=world.scenicStops.stops.filter(stop=>stop.kind==='remote-lookout');
 const result=createOpenWorldRemoteLookoutAccessRoutes({stops});
 assert.equal(result.count,8);
 assert.equal(world.lookoutAccessRoutes.count,8);
 assert.equal(world.remoteTrailNetwork.lookoutAccessPathCount,8);
 assert.equal(world.ribbons.filter(path=>path.kind==='remote-lookout-access').length,8);
 assert.equal(world.roads.filter(road=>road.kind==='remote-lookout-access').length,8);
 for(const stop of stops){
  const route=result.routes.find(path=>path.remoteTrailIndex===stop.remoteTrailIndex);
  assert.ok(route,stop.remoteTrailName+' has an access route');
  assert.equal(route.width,5.8);
  assert.deepEqual(route.points[0],[stop.trailX,stop.trailZ]);
  assert.deepEqual(route.points[1],[stop.x,stop.z]);
  assert.ok(Math.hypot(route.points[1][0]-route.points[0][0],route.points[1][1]-route.points[0][1])>10);
 }
});

test('all eleven destinations expose eight lookout access routes to the shared road and ribbon graphs',()=>{
 let total=0;
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  const paths=world.ribbons.filter(path=>path.kind==='remote-lookout-access');
  const roads=world.roads.filter(road=>road.kind==='remote-lookout-access');
  assert.equal(world.scenicStops.count,19,map.id+' discovery count');
  assert.equal(paths.length,8,map.id+' route count');
  assert.equal(roads.length,8,map.id+' road count');
  for(const path of paths){
   assert.equal(path.points.length,2);
   const [a,b]=path.points;
   const descriptor=roads.find(road=>road.remoteTrailIndex===path.remoteTrailIndex);
   assert.ok(descriptor,map.id+' route has road descriptor');
   assert.ok(Math.abs(descriptor.length-Math.hypot(b[0]-a[0],b[1]-a[1]))<1e-6);
   assert.equal(descriptor.width,path.width);
  }
  total+=paths.length;
 }
 assert.equal(total,88);
});

test('access route planner rejects malformed, duplicate and incomplete geometry',()=>{
 const stop={kind:'remote-lookout',x:100,z:0,trailX:0,trailZ:0,trailWidth:8,width:14,accessGap:32,remoteTrailIndex:0};
 assert.throws(()=>createOpenWorldRemoteLookoutAccessRoutes({stops:[stop]}),RangeError);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessRoutes({stops:[{...stop,accessGap:4,remoteTrailIndex:0},{...stop,accessGap:4,remoteTrailIndex:0}]}),RangeError);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessRoutes({stops:[{...stop,accessGap:4,width:0}]}),RangeError);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessRoutes({stops:[],width:3}),RangeError);
});
