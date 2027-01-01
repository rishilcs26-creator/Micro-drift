import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldLandmarkForecourtPlan} from '../src/openWorldLandmarkForecourts.js';
const landmarks=[
 {x:10,z:20,yaw:0,width:30,depth:26,height:14,landmarkType:'lookout'},
 {x:-40,z:80,yaw:Math.PI/2,width:28,depth:24,height:13,landmarkType:'heritage-arch'},
 {x:300,z:300,yaw:1,width:30,depth:26,height:14,landmarkType:'observatory'},
 {x:0,z:0,yaw:0,width:12,depth:12,height:8,landmarkType:null}
];
test('plans deterministic forecourts only for supported destination landmarks',()=>{
 const a=createOpenWorldLandmarkForecourtPlan(landmarks),b=createOpenWorldLandmarkForecourtPlan(landmarks);
 assert.deepEqual(a,b);assert.equal(a.forecourtCount,3);
 assert.ok(a.forecourts.every(f=>f.planters.length===2&&f.bollards.length===4));
});
test('places forecourts in front of landmarks with rotated approach alignment',()=>{
 const [f]=createOpenWorldLandmarkForecourtPlan([landmarks[0]]).forecourts;
 assert.ok(f.z>landmarks[0].z+landmarks[0].depth*.5);
 assert.ok(Math.abs(f.bollards[0].x-f.approach.x)<=f.approach.width*.8);
 assert.equal(f.approach.yaw,f.yaw);
 const [rotated]=createOpenWorldLandmarkForecourtPlan([landmarks[1]]).forecourts;
 assert.ok(rotated.x>landmarks[1].x);
});
test('honours forecourt cap and validates settings',()=>{
 assert.equal(createOpenWorldLandmarkForecourtPlan(landmarks,{maxForecourts:1}).forecourtCount,1);
 assert.throws(()=>createOpenWorldLandmarkForecourtPlan(landmarks,{maxForecourts:81}),RangeError);
 assert.throws(()=>createOpenWorldLandmarkForecourtPlan(landmarks,{approachLength:2}),RangeError);
});
test('ignores malformed, non-landmark and undersized buildings',()=>{
 const p=createOpenWorldLandmarkForecourtPlan([{...landmarks[0],x:NaN},{...landmarks[0],landmarkType:'residential'},{...landmarks[0],width:4}]);
 assert.equal(p.forecourtCount,0);
});
test('runtime integrates landmark forecourt surfaces and diagnostics',async()=>{
 const {readFile}=await import('node:fs/promises');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldLandmarkForecourtPlan/);assert.match(main,/landmarkForecourtReport/);assert.match(main,/landmarkForecourtApproachMaterial/);
});
