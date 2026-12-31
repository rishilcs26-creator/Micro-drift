import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldMountainStreamBankColliders} from '../src/openWorldMountainStreamBankCollision.js';
import {createMountainStreamDetailPlan} from '../src/openWorldMountainStreamDetails.js';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
const paths=[
 {width:5,points:[{x:0,y:10,z:0},{x:20,y:9,z:2},{x:40,y:8,z:0}]},
 {width:4,points:[{x:1000,y:12,z:1000},{x:1020,y:11,z:1002},{x:1040,y:10,z:1000}]}
];
test('water-edge capsules follow exact inner bank rails and close each stream end',()=>{
 const detail=createMountainStreamDetailPlan({paths,rockCount:0});
 const result=createOpenWorldMountainStreamBankColliders(detail);
 assert.equal(detail.bankRanges.length,2);
 assert.equal(result.segments.length,12);
 assert.equal(result.segments.filter(s=>s.kind==='mountain-stream-water-edge').length,8);
 assert.equal(result.segments.filter(s=>s.kind==='mountain-stream-end-bank').length,4);
 assert.ok(result.segments.every(s=>s.radius===.32));
 const positions=detail.bankPositions;
 const firstA={x:positions[0],z:positions[2]},firstB={x:positions[6],z:positions[8]};
 assert.deepEqual([result.segments[0].x1,result.segments[0].z1,result.segments[0].x2,result.segments[0].z2],[firstA.x,firstA.z,positions[12],positions[14]]);
 assert.deepEqual([result.segments.at(-1).x1,result.segments.at(-1).z1],[positions[60],positions[62]]);
 assert.deepEqual([result.segments.at(-1).x2,result.segments.at(-1).z2],[positions[66],positions[68]]);
 assert.notDeepEqual([firstA.x,firstA.z],[firstB.x,firstB.z]);
});
test('separate stream path ranges never create a bridge between distant streams',()=>{
 const detail=createMountainStreamDetailPlan({paths,rockCount:0});
 const result=createOpenWorldMountainStreamBankColliders(detail);
 assert.equal(result.segments.length,12);
 for(const segment of result.segments){
  const midX=(segment.x1+segment.x2)*.5,midZ=(segment.z1+segment.z2)*.5;
  const nearFirst=Math.hypot(midX-20,midZ)<100;
  const nearSecond=Math.hypot(midX-1020,midZ-1000)<100;
  assert.ok(nearFirst||nearSecond,'every capsule must belong to one authored stream path');
 }
});
test('malformed ranges, non-finite vertices, caps and invalid settings fail safely',()=>{
 const detail=createMountainStreamDetailPlan({paths,rockCount:0});
 assert.throws(()=>createOpenWorldMountainStreamBankColliders(null),/plan/);
 assert.throws(()=>createOpenWorldMountainStreamBankColliders(detail,{radius:0}),/settings/);
 assert.throws(()=>createOpenWorldMountainStreamBankColliders(detail,{maxSegments:1.5}),/settings/);
 assert.equal(createOpenWorldMountainStreamBankColliders(detail,{maxSegments:0}).segments.length,0);
 const malformed={bankPositions:[0,0,0,1,0,0,0,0,1,1,0,1],bankRanges:[{vertexStart:0,vertexCount:4}]};
 assert.equal(createOpenWorldMountainStreamBankColliders(malformed).segments.length,0);
 const nonFinite={bankPositions:Array(36).fill(NaN),bankRanges:[{vertexStart:0,vertexCount:12}]};
 assert.equal(createOpenWorldMountainStreamBankColliders(nonFinite).segments.length,0);
});
test('stream bank colliders reset per map and enter the open-world static broadphase',()=>{
 assert.match(main,/createOpenWorldMountainStreamBankColliders\(streamDetail\)/);
 assert.match(main,/getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_STREAM_BANK_COLLIDERS=\{segments:\[\],circles:\[\]\}/);
 assert.match(main,/\.\.\.getOpenWorldCollisionRegistries\(\)\.OPEN_WORLD_STREAM_BANK_COLLIDERS\.segments/);
 assert.match(main,/openWorldMountainStreamBankCollision\.js\?v=build-577-stream-bank-collision-1/);
 assert.match(main,/openWorldMountainStreamDetails\.js\?v=downhill-waterfall-direction-2&build-577-bank-ranges-1/);
 assert.match(html,/build-577-stream-bank-collision-1/);
 assert.match(classic,/build-577-stream-bank-collision-1/);
});
