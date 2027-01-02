import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldOuterSettlementLandmarkPlan} from '../src/openWorldOuterSettlementLandmarks.js';

const settlements=[
 {id:'outer-1',kind:'garage',x:4200,z:300,name:'SERVICE DEPOT'},
 {id:'outer-2',kind:'tower',x:3000,z:3000,name:'CLOCKTOWER PLAZA'},
 {id:'outer-3',kind:'garden',x:-3000,z:3200,name:'GARDEN POCKET'},
 {id:'outer-4',kind:'stunt',x:-4100,z:200,name:'STUNT YARD'},
 {id:'outer-5',kind:'garage',x:-3900,z:-1600,name:'SERVICE DEPOT'},
 {id:'outer-6',kind:'tower',x:-900,z:-4200,name:'CLOCKTOWER PLAZA'},
 {id:'outer-7',kind:'garden',x:2500,z:-3400,name:'GARDEN POCKET'},
 {id:'outer-8',kind:'stunt',x:4100,z:-800,name:'STUNT YARD'}
];

test('each of eight outer settlements receives one deterministic identity landmark',()=>{
 const first=createOpenWorldOuterSettlementLandmarkPlan(settlements);
 const second=createOpenWorldOuterSettlementLandmarkPlan(settlements);
 assert.equal(first.landmarkCount,8);
 assert.deepEqual(first,second);
 assert.deepEqual(first.landmarks.map(item=>item.kind),settlements.map(item=>item.kind));
 assert.equal(new Set(first.landmarks.map(item=>item.id)).size,8);
 assert.ok(first.components.length>=50&&first.components.length<=100);
 assert.equal(first.components.filter(part=>part.role==='sign').length,8);
 assert.ok(first.landmarks.every(item=>item.components.filter(part=>part.role==='sign').length===1));
});

test('landmark components inherit settlement positions and face the regional centre',()=>{
 const plan=createOpenWorldOuterSettlementLandmarkPlan(settlements.slice(0,4));
 for(const landmark of plan.landmarks){
  assert.ok(Math.abs(Math.sin(landmark.yaw)*landmark.z-Math.cos(landmark.yaw)*landmark.x)<1e-8);
  assert.ok(Math.sin(landmark.yaw)*(-landmark.x)+Math.cos(landmark.yaw)*(-landmark.z)>0);
  assert.ok(landmark.components.every(part=>[part.x,part.z,part.yaw,part.width,part.height,part.length].every(Number.isFinite)));
  assert.ok(landmark.components.every(part=>part.width>0&&part.height>0&&part.length>0));
 }
});

test('landmark profiles remain visually distinct across all four settlement types',()=>{
 const plan=createOpenWorldOuterSettlementLandmarkPlan(settlements.slice(0,4));
 assert.equal(new Set(plan.landmarks.map(item=>item.name)).size,4);
 assert.equal(new Set(plan.landmarks.map(item=>item.kind)).size,4);
 assert.ok(plan.landmarks.every(item=>item.componentCount>=7));
});

test('planner rejects malformed settlements, duplicate IDs, unknown types and excess counts',()=>{
 assert.throws(()=>createOpenWorldOuterSettlementLandmarkPlan(null),/array/);
 assert.throws(()=>createOpenWorldOuterSettlementLandmarkPlan([{id:'x',kind:'garage',x:NaN,z:0}]),/finite position/);
 assert.throws(()=>createOpenWorldOuterSettlementLandmarkPlan([{id:'x',kind:'garage',x:0,z:0},{id:'x',kind:'tower',x:1,z:1}]),/unique/);
 assert.throws(()=>createOpenWorldOuterSettlementLandmarkPlan([{id:'x',kind:'unknown',x:0,z:0}]),/Unsupported/);
 assert.throws(()=>createOpenWorldOuterSettlementLandmarkPlan(settlements,{maxLandmarks:7}),/hard cap/);
 assert.throws(()=>createOpenWorldOuterSettlementLandmarkPlan([],{maxLandmarks:9}),/cap/);
});

test('runtime renders the planned landmarks as terrain-aligned static scenery',async()=>{
 const {readFileSync}=await import('node:fs');
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldOuterSettlementLandmarkPlan/);
 assert.match(main,/openWorldLayout\.outerSettlements/);
 assert.match(main,/outerSettlementLandmarkReport/);
 assert.match(main,/sampleOpenWorldGroundHeight\(landmarkPart\.x,landmarkPart\.z\)/);
 assert.match(main,/outerSettlementSignMaterials/);
 assert.match(main,/new THREE\.CanvasTexture\(signCanvas\)/);
 assert.match(main,/fillText\(landmarkPart\.landmarkName/);
 assert.match(main,/new THREE\.PlaneGeometry\(landmarkPart\.width\*\.94,landmarkPart\.height\*\.9\)/);
 assert.match(main,/outer-settlement-sign-face/);
 assert.match(main,/Math\.sin\(landmarkPart\.yaw\)\*faceOffset/);
});
