import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainStreamDetailPlan} from '../src/openWorldMountainStreamDetails.js';
const paths=[{width:5,points:Array.from({length:12},(_,i)=>({x:i*30,y:60-i*.8,z:Math.sin(i*.4)*8}))},{width:4,points:Array.from({length:12},(_,i)=>({x:i*28,y:58-i*.7,z:150+Math.sin(i*.3)*7}))}];
const args={paths,seed:17,rockCount:40};
test('creates paired bank ribbons with bounded rounded stream stones',()=>{const p=createMountainStreamDetailPlan(args);assert.equal(p.bankVertexCount,paths.length*paths[0].points.length*4);assert.equal(p.rockCount,40);assert.equal(p.bankIndices.length%3,0);});
test('detects and bounds steep drops as waterfall sheets',()=>{const steep=[{width:5,points:Array.from({length:8},(_,i)=>({x:i*20,y:i<4?80:65-i,z:0}))}];const p=createMountainStreamDetailPlan({...args,paths:steep,fallThreshold:4,maxFalls:3});assert.equal(p.fallCount,1);assert.equal(p.fallPositions.length,12);});
test('produces deterministic detail for a fixed seed',()=>assert.deepEqual(createMountainStreamDetailPlan(args),createMountainStreamDetailPlan(args)));
test('rejects malformed settings and ignores invalid paths safely',()=>{assert.throws(()=>createMountainStreamDetailPlan({...args,rockCount:1000}),RangeError);assert.throws(()=>createMountainStreamDetailPlan({...args,bankWidth:99}),RangeError);const p=createMountainStreamDetailPlan({...args,paths:[{points:[{x:0,y:0,z:0}]}]});assert.equal(p.rockCount,0);});

test('waterfall sheets are generated only for descents in the selected downstream direction',()=>{
 const uphill=[{width:5,flowDirection:1,points:[{x:0,y:40,z:0},{x:20,y:60,z:0},{x:40,y:62,z:0}]}];
 const downstream=[{width:5,flowDirection:-1,points:[{x:0,y:40,z:0},{x:20,y:60,z:0},{x:40,y:62,z:0}]}];
 assert.equal(createMountainStreamDetailPlan({...args,paths:uphill,fallThreshold:4}).fallCount,0);
 assert.equal(createMountainStreamDetailPlan({...args,paths:downstream,fallThreshold:4}).fallCount,1);
});


test('bank ranges preserve separate stream paths for collision boundary construction',()=>{
 const p=createMountainStreamDetailPlan({paths,seed:17,rockCount:0});
 assert.equal(p.bankRanges.length,paths.length);
 assert.deepEqual(p.bankRanges.map(r=>[r.vertexStart,r.vertexCount]),[[0,48],[48,48]]);
 assert.equal(p.bankRanges[0].vertexStart+p.bankRanges[0].vertexCount,p.bankRanges[1].vertexStart);
});
