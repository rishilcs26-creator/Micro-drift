import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry,MAP_WORLD_SCALE} from '../src/maps.js';
import {createOpenWorldLandmarkNetwork} from '../src/openWorldLandmarkNetwork.js';
import {createOpenWorldArchitecturePlan,buildOpenWorldArchitecture} from '../src/openWorldArchitecture.js';

const makeRemoteLoop=()=>({paths:[{kind:'remote-highland-loop',closed:true,points:Array.from({length:64},(_,i)=>[Math.cos(i/64*Math.PI*2)*590,Math.sin(i/64*Math.PI*2)*590])}]});

test('remote landmark network validates its loop and configuration',()=>{
 assert.throws(()=>createOpenWorldLandmarkNetwork(),TypeError);
 assert.throws(()=>createOpenWorldLandmarkNetwork({remoteTrailNetwork:makeRemoteLoop(),branchLength:40}),RangeError);
 assert.throws(()=>createOpenWorldLandmarkNetwork({remoteTrailNetwork:makeRemoteLoop(),segments:2}),RangeError);
 const plan=createOpenWorldLandmarkNetwork({remoteTrailNetwork:makeRemoteLoop(),seed:19});
 assert.equal(plan.landmarkCount,3);
 assert.equal(plan.paths.length,3);
 assert.equal(plan.districts.length,3);
 assert.deepEqual(plan,createOpenWorldLandmarkNetwork({remoteTrailNetwork:makeRemoteLoop(),seed:19}));
});

test('landmark branches join the highland loop exactly and produce finite accessible sites',()=>{
 const loop=makeRemoteLoop().paths[0];
 const plan=createOpenWorldLandmarkNetwork({remoteTrailNetwork:makeRemoteLoop(),worldScale:8,seed:19});
 const indices=[8,24,40];
 for(let i=0;i<3;i++){
  assert.deepEqual(plan.paths[i].points[0],loop.points[indices[i]]);
  assert.equal(plan.paths[i].closed,false);
  assert.equal(plan.paths[i].width,6);
  assert.ok(plan.paths[i].length>=12);
  assert.ok(plan.paths[i].points.every(p=>p.every(Number.isFinite)));
  assert.equal(plan.districts[i].x,plan.paths[i].points.at(-1)[0]*8);
  assert.equal(plan.districts[i].z,plan.paths[i].points.at(-1)[1]*8);
 }
 assert.deepEqual(new Set(plan.districts.map(d=>d.landmarkType)),new Set(['lookout','heritage-arch','observatory']));
});

test('all eleven worlds integrate landmark roads, ribbons and architecture-ready districts',()=>{
 for(const map of Object.values(MAPS)){
  const layout=buildOpenWorldGeometry(map);
  assert.equal(layout.landmarkNetwork.landmarkCount,3,map.id);
  assert.equal(layout.landmarkNetwork.paths.length,3,map.id);
  assert.equal(layout.ribbons.filter(r=>r.kind==='remote-landmark-access').length,3,map.id);
  assert.equal(layout.roads.filter(r=>r.kind==='remote-landmark-access').length,24,map.id);
  assert.equal(layout.districts.filter(d=>d.kind==='landmark').length,3,map.id);
  const architecture=createOpenWorldArchitecturePlan({roads:layout.roads,districts:layout.districts,seed:589,destinationId:map.id});
  const landmarks=architecture.buildings.filter(b=>b.landmarkType);
  assert.equal(landmarks.length,3,map.id+' distinct landmark structures');
  assert.deepEqual(new Set(landmarks.map(b=>b.landmarkType)),new Set(['lookout','heritage-arch','observatory']),map.id);
  assert.ok(landmarks.every(b=>b.width>0&&b.depth>0&&b.height>0&&Number.isFinite(b.clearance)),map.id);
  let boxes=0;
  const rendered=buildOpenWorldArchitecture({plan:{...architecture,buildings:landmarks},addBox:()=>{boxes++;},mat:()=>({})});
  assert.equal(rendered,3,map.id);
  assert.ok(boxes>30,map.id+' custom landmark geometry is emitted');
 }
 assert.equal(MAP_WORLD_SCALE,8);
});
