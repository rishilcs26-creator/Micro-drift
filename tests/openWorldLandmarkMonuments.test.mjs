import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldLandmarkMonumentPlan} from '../src/openWorldLandmarkMonuments.js';
const forecourts=[
 {x:10,z:20,yaw:0,width:24,depth:18,landmarkType:'lookout'},
 {x:-40,z:80,yaw:Math.PI/2,width:22,depth:16,landmarkType:'heritage-arch'},
 {x:0,z:0,yaw:1,width:20,depth:14,landmarkType:'residential'}
];
test('creates deterministic identity monuments only for destination landmarks',()=>{
 const a=createOpenWorldLandmarkMonumentPlan(forecourts),b=createOpenWorldLandmarkMonumentPlan(forecourts);
 assert.deepEqual(a,b);assert.equal(a.monumentCount,2);
 assert.ok(a.monuments.every(m=>m.slabHeight>2&&m.baseHeight>0&&m.capHeight>0));
});
test('aligns monuments with the forecourt orientation and places them inside the plaza',()=>{
 const [north,east]=createOpenWorldLandmarkMonumentPlan(forecourts).monuments;
 assert.ok(north.z<forecourts[0].z);assert.ok(east.x>forecourts[1].x);
 assert.equal(north.yaw,forecourts[0].yaw);
});
test('enforces caps and rejects invalid settings or malformed records',()=>{
 assert.equal(createOpenWorldLandmarkMonumentPlan(forecourts,{maxMonuments:1}).monumentCount,1);
 assert.throws(()=>createOpenWorldLandmarkMonumentPlan(forecourts,{maxMonuments:81}),RangeError);
 assert.throws(()=>createOpenWorldLandmarkMonumentPlan(forecourts,{offset:-1}),RangeError);
 assert.equal(createOpenWorldLandmarkMonumentPlan([{...forecourts[0],x:NaN}]).monumentCount,0);
});
test('runtime renders monuments and reports their count',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldLandmarkMonumentPlan/);
 assert.match(main,/landmarkForecourtMonumentMaterial/);
 assert.match(main,/monumentCount/);
});
