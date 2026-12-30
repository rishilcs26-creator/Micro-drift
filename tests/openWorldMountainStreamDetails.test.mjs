import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainStreamDetailPlan} from '../src/openWorldMountainStreamDetails.js';
const paths=[{width:5,points:Array.from({length:12},(_,i)=>({x:i*30,y:60-i*.8,z:Math.sin(i*.4)*8}))},{width:4,points:Array.from({length:12},(_,i)=>({x:i*28,y:58-i*.7,z:150+Math.sin(i*.3)*7}))}];
const args={paths,seed:17,rockCount:40};
test('creates paired bank ribbons with bounded rounded stream stones',()=>{const p=createMountainStreamDetailPlan(args);assert.equal(p.bankVertexCount,paths.length*paths[0].points.length*4);assert.equal(p.rockCount,40);assert.equal(p.bankIndices.length%3,0);});
test('detects and bounds steep drops as waterfall sheets',()=>{const steep=[{width:5,points:Array.from({length:8},(_,i)=>({x:i*20,y:i<4?80:65-i,z:0}))}];const p=createMountainStreamDetailPlan({...args,paths:steep,fallThreshold:4,maxFalls:3});assert.equal(p.fallCount,1);assert.equal(p.fallPositions.length,12);});
test('produces deterministic detail for a fixed seed',()=>assert.deepEqual(createMountainStreamDetailPlan(args),createMountainStreamDetailPlan(args)));
test('rejects malformed settings and ignores invalid paths safely',()=>{assert.throws(()=>createMountainStreamDetailPlan({...args,rockCount:1000}),RangeError);assert.throws(()=>createMountainStreamDetailPlan({...args,bankWidth:99}),RangeError);const p=createMountainStreamDetailPlan({...args,paths:[{points:[{x:0,y:0,z:0}]}]});assert.equal(p.rockCount,0);});

test('creates bounded annular foam shelves at waterfall plunge points',()=>{
 const steep=[{width:5,points:Array.from({length:8},(_,i)=>({x:i*20,y:i<4?80:65-i,z:0}))}];
 const p=createMountainStreamDetailPlan({...args,paths:steep,fallThreshold:4,maxFalls:3});
 assert.equal(p.plungeFoamVertexCount,p.fallCount*32);
 assert.equal(p.plungeFoamIndices.length,p.fallCount*16*6);
 assert.ok(p.plungeFoamPositions.every(Number.isFinite));
});

test('does not mistake uphill terrain steps for waterfalls',()=>{
 const uphill=[{width:5,points:Array.from({length:8},(_,i)=>({x:i*20,y:i<4?60:75+i,z:0}))}];
 const p=createMountainStreamDetailPlan({...args,paths:uphill,fallThreshold:4,maxFalls:3});
 assert.equal(p.fallCount,0);
 assert.equal(p.plungeFoamVertexCount,0);
});
test('detects only downstream-facing height drops when traversing a mixed profile',()=>{
 const mixed=[{width:5,points:[{x:0,y:80,z:0},{x:20,y:79,z:0},{x:40,y:60,z:0},{x:60,y:72,z:0},{x:80,y:71,z:0},{x:100,y:50,z:0}]}];
 const p=createMountainStreamDetailPlan({...args,paths:mixed,fallThreshold:5,maxFalls:5});
 assert.equal(p.fallCount,2);
});
