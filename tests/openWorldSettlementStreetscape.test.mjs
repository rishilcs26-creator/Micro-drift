import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldSettlementStreetscape} from '../src/openWorldSettlementStreetscape.js';
const paths=[
 {settlementId:'village-1',kind:'settlement-main-street',width:8.4,points:[[-92,0],[92,0]]},
 {settlementId:'village-1',kind:'settlement-cross-street',width:8.4,points:[[-92,-34],[92,-34]]},
 {settlementId:'village-1',kind:'settlement-market-lane',width:8.4,points:[[0,-70],[0,70]]},
 {settlementId:'village-2',kind:'settlement-main-street',width:8.4,points:[[300,0],[500,0]]}
];
test('subdivides long settlement pavements into short paired terrain-sampling modules',()=>{
 const plan=createOpenWorldSettlementStreetscape(paths);
 assert.ok(plan.sidewalkCount>8);
 assert.equal(plan.sidewalkCount,plan.sidewalks.length);
 assert.equal(plan.curbCount,plan.curbs.length);
 assert.equal(plan.curbCount,plan.sidewalkCount);
 const main=plan.sidewalks.filter(x=>x.kind==='settlement-main-street'&&x.settlementId==='village-1');
 assert.equal(main.length,32);
 const sides=[-1,1].map(side=>main.filter(x=>x.side===side));
 assert.ok(sides.every(side=>side.length===16));
 const sideMeans=sides.map(side=>side.reduce((sum,x)=>sum+x.z,0)/side.length);
 assert.ok(sideMeans[0]*sideMeans[1]<0);
 assert.ok(main.every(x=>Math.abs(x.width-1.7)<1e-9&&x.length<=12.2&&x.pieceCount===16));
 assert.ok(plan.sidewalks.every(x=>x.pieceIndex>=0&&x.pieceIndex<x.pieceCount));
 assert.ok(plan.curbs.every((curb,i)=>{const pavement=plan.sidewalks[i],offset=(curb.x-pavement.x)*Math.cos(pavement.yaw)+(curb.z-pavement.z)*-Math.sin(pavement.yaw);return curb.side===pavement.side&&Math.abs(offset-pavement.side*.77)<1e-8&&curb.length===pavement.length&&curb.height===.18;}));
});
test('creates deterministic zebra crossings only at connected settlement intersections',()=>{
 const a=createOpenWorldSettlementStreetscape(paths),b=createOpenWorldSettlementStreetscape(paths);
 assert.deepEqual(a,b);
 assert.equal(a.intersectionCount,1);
 assert.equal(a.crosswalkStripeCount,5);
 assert.equal(a.tactilePavingCount,2);
 assert.equal(a.tactilePavings.length,2);
 assert.deepEqual(a.tactilePavings.map(x=>x.side),[-1,1]);
 assert.ok(a.tactilePavings.every(x=>x.width===.72&&x.length===1&&x.height===.025&&x.settlementId==='village-1'));
 assert.ok(a.tactilePavings.every(x=>Number.isFinite(x.x)&&Number.isFinite(x.z)&&Math.abs(x.yaw-Math.PI/2)<1e-9));
 assert.ok(a.crosswalks.every(x=>x.settlementId==='village-1'&&x.width>6));
});
test('rejects invalid dimensions and caps generated static geometry',()=>{
 assert.throws(()=>createOpenWorldSettlementStreetscape(paths,{sidewalkWidth:0}),RangeError);
 assert.throws(()=>createOpenWorldSettlementStreetscape(paths,{maxSegmentLength:3}),RangeError);
 const capped=createOpenWorldSettlementStreetscape(paths,{maxSidewalks:2,maxCrosswalks:3});
 assert.equal(capped.sidewalks.length,2);assert.equal(capped.curbs.length,2);assert.equal(capped.crosswalks.length,3);
 assert.equal(capped.sidewalkTruncated,true);assert.equal(capped.crosswalkTruncated,true);
 const tactileCapped=createOpenWorldSettlementStreetscape(paths,{maxCrosswalks:0});
 assert.equal(tactileCapped.tactilePavingCount,0);assert.equal(tactileCapped.tactilePavingTruncated,true);
 const curbCapped=createOpenWorldSettlementStreetscape(paths,{maxCurbs:1});assert.equal(curbCapped.curbs.length,1);assert.equal(curbCapped.curbTruncated,true);
 assert.throws(()=>createOpenWorldSettlementStreetscape(paths,{curbWidth:1}),RangeError);
});
test('ignores malformed and short path segments without emitting non-finite geometry',()=>{
 const plan=createOpenWorldSettlementStreetscape([{settlementId:'x',width:8,kind:'x',points:[[0,0],[1,1],[NaN,2]]}]);
 assert.equal(plan.sidewalkCount,0);assert.equal(plan.crosswalkStripeCount,0);
});

test('renderer builds tactile tiles and raised studs with two instanced batches',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const start=main.indexOf('// Tactile warning pads mark both curbside ends');
 const end=main.indexOf('settlementStreetscapeReport=',start);
 assert.ok(start>=0&&end>start);
 const section=main.slice(start,end);
 for(const token of [
  'new THREE.InstancedMesh','tactileTileBatch=new THREE.InstancedMesh',
  'tactileStudBatch=new THREE.InstancedMesh','tactileTileBatch.instanceMatrix.needsUpdate=true',
  'tactileStudBatch.instanceMatrix.needsUpdate=true','scene.add(tactileTileBatch,tactileStudBatch)',
  'gy+tile.height+.012','tactilePose.scale.set(.038,.012,.038)',
  '12 mm hemispherical stud rests directly on the 25 mm plate top'
 ])assert.ok(section.includes(token),'missing renderer integration: '+token);
});
