import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {createScenicStopPlan} from '../src/openWorldScenicStops.js';
import {createOpenWorldOuterSettlementDiscoveryStops} from '../src/openWorldOuterSettlementDiscoveryStops.js';
import {createOpenWorldRemoteTrailDiscoveryStops} from '../src/openWorldRemoteTrailDiscoveryStops.js';
import {createOpenWorldDiscoveryPlan} from '../src/openWorldDiscoveries.js';
import {createOpenWorldDiscoveryLandmarkPlan} from '../src/openWorldDiscoveryLandmarks.js';

function makePlan(map,index){
 const world=buildOpenWorldGeometry(map);
 const inner=createScenicStopPlan({roads:world.roads.filter(road=>!road.settlementId&&!road.kind?.startsWith('remote-')),districts:world.districts,seed:index+901,count:3});
 const outer=createOpenWorldOuterSettlementDiscoveryStops({settlements:world.outerSettlements,roads:world.roads,reservedStops:inner.stops,seed:index+2201});
 let remote;try{remote=createOpenWorldRemoteTrailDiscoveryStops({trails:world.ribbons.filter(path=>path.kind==='remote-scenic-trail'),districts:world.districts,reservedStops:[...inner.stops,...outer.stops],seed:index+3201});}catch(error){throw new Error(map.id+': '+error.message);}
 return {world,inner,outer,remote};
}

test('one deterministic, road-adjacent lookout is placed for each of the eight remote trails',()=>{
 const {world,remote}=makePlan(MAPS.desk,0);
 assert.equal(remote.count,8);assert.equal(remote.trailCount,8);
 assert.equal(remote.accessPathCount,8);
 assert.equal(remote.accessPaths.length,8);
 assert.ok(remote.accessPaths.every((path,index)=>path.kind==='remote-lookout-access'&&path.width===5.8&&path.points.length===2&&path.remoteTrailIndex===index));
 for(let i=0;i<8;i++){
  const trail=world.ribbons.filter(path=>path.kind==='remote-scenic-trail')[i],access=remote.accessPaths[i],stop=remote.stops[i];
  assert.ok(trail.points.some(point=>Math.hypot(point[0]-access.points[0][0],point[1]-access.points[0][1])<1e-6),'access spur must begin on a trail vertex');
  assert.ok(Math.hypot(access.points[1][0]-stop.x,access.points[1][1]-stop.z)<1e-6,'access spur must terminate at the lookout pad');
  assert.ok(Math.hypot(access.points[1][0]-access.points[0][0],access.points[1][1]-access.points[0][1])>10);
 }
 assert.equal(new Set(remote.stops.map(stop=>stop.remoteTrailName)).size,8);
 assert.deepEqual(remote,makePlan(MAPS.desk,0).remote);
 for(const stop of remote.stops){
  assert.equal(stop.kind,'remote-lookout');
  assert.ok(Number.isFinite(stop.x)&&Number.isFinite(stop.z)&&Number.isFinite(stop.yaw));
  assert.ok(stop.length>=18&&stop.width>=8);
  assert.ok(Math.hypot(stop.x,stop.z)<4980);
  assert.ok(world.districts.every(d=>Math.hypot(stop.x-d.x,stop.z-d.z)>=145));
 }
});

test('all eleven destinations receive three inner, eight settlement and eight remote lookout stops',()=>{
 let total=0;
 Object.values(MAPS).forEach((map,index)=>{
  const {world,inner,outer,remote}=makePlan(map,index);
  assert.equal(inner.count,3,map.id+' inner scenic stops');
  assert.equal(outer.count,8,map.id+' settlement stops');
  assert.equal(remote.count,8,map.id+' remote lookouts');
  assert.equal(remote.accessPathCount,8,map.id+' drivable lookout access spurs');
  assert.equal(world.remoteTrailNetwork.lookoutAccessPathCount,8,map.id+' integrated lookout access paths');
  assert.equal(world.ribbons.filter(path=>path.kind==='remote-lookout-access').length,8,map.id+' route graph lookout spurs');
  assert.equal(world.roads.filter(road=>road.kind==='remote-lookout-access').length,8,map.id+' drivable road segments');
  const all=[...inner.stops,...outer.stops,...remote.stops];
  assert.equal(all.length,19,map.id+' total discoveries');
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert.ok(Math.hypot(all[i].x-all[j].x,all[i].z-all[j].z)>=145,map.id+' stops stay separated');
  total+=remote.count;
 });
 assert.equal(total,88);
});

test('remote lookout placement rejects malformed or incomplete trail plans',()=>{
 assert.throws(()=>createOpenWorldRemoteTrailDiscoveryStops({trails:[]}),TypeError);
 assert.throws(()=>createOpenWorldRemoteTrailDiscoveryStops({trails:Array.from({length:8},()=>({kind:'wrong',points:[[0,0],[1,1]],width:6}))}),TypeError);
 assert.throws(()=>createOpenWorldRemoteTrailDiscoveryStops({trails:Array.from({length:8},()=>({kind:'remote-scenic-trail',points:[[0,0],[1,1],[2,2],[3,3],[4,4]],width:6})),minSpacing:40}),RangeError);
});

test('remote lookouts extend the stable discovery journal and landmark plan to nineteen sites',()=>{
 const {inner,outer,remote}=makePlan(MAPS.desk,0),stops=[...inner.stops,...outer.stops,...remote.stops];
 const discoveries=createOpenWorldDiscoveryPlan({stops,destinationId:'desk'}).discoveries;
 const landmarks=createOpenWorldDiscoveryLandmarkPlan({stops,discoveries});
 assert.equal(discoveries.length,19);
 assert.equal(landmarks.sites.length,19);
 assert.equal(discoveries[11].title,remote.stops[0].remoteTrailName);
 assert.equal(discoveries[18].title,remote.stops[7].remoteTrailName);
});
