import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadCutBankColliders} from '../src/openWorldRoadCutBankCollision.js';
import {createOpenWorldRoadCuttingPlan} from '../src/openWorldRoadCuttings.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('cut-bank collision boundaries follow the exact inner toe and outer crest vertices',()=>{
 const plan={positions:[0,0,1,0,4,2,0,0,3, 10,0,1,10,4,2,10,0,3],banks:[{vertexStart:0,vertexCount:6}]};
 const result=createOpenWorldRoadCutBankColliders(plan);
 assert.equal(result.segments.length,4);
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[0,1,10,1]);
 assert.equal(result.segments[0].kind,'road-cut-bank-toe');
 assert.equal(result.segments[1].kind,'road-cut-bank-crest');
 assert.equal(result.segments[2].kind,'road-cut-bank-end');
});
test('generated road cut banks receive bounded collision coverage',()=>{
 const plan=createOpenWorldRoadCuttingPlan([{x:0,z:0,yaw:0,width:12,length:180}],{maxRoads:1,minLength:54,segmentsPerRoad:12,seed:5});
 const result=createOpenWorldRoadCutBankColliders(plan);
 assert.equal(plan.banks.length,2);
 assert.equal(result.segments.length,2*(12*2+2));
 assert.ok(result.segments.every(s=>s.radius===.42));
});
test('malformed geometry and invalid caps are rejected safely',()=>{
 assert.throws(()=>createOpenWorldRoadCutBankColliders(null),/geometry plan/);
 assert.throws(()=>createOpenWorldRoadCutBankColliders({positions:[],banks:[]},{radius:0}),/settings/);
 const result=createOpenWorldRoadCutBankColliders({positions:[0,0,0],banks:[{vertexStart:0,vertexCount:3}]});
 assert.equal(result.segments.length,0);
});
test('road-cut colliders are reset and wired into open-world physics only',()=>{
 assert.match(main,/createOpenWorldRoadCutBankColliders\(cuttings\)/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROAD_CUT_COLLIDERS\.segments/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_ROAD_CUT_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(html,/build-483-road-cut-bank-collisions-1/);
});
