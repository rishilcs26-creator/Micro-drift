import test from 'node:test';
import assert from 'node:assert/strict';
import {createCollisionSpatialGrid,createCollisionSpatialGridQueryView,forEachNearbyCollision,getCollisionSpatialGridStats} from '../src/collisionSpatialGrid.js';

test('indexes static segments and circles into a bounded local broadphase',()=>{
 const nearSegment=Object.freeze({x1:1,z1:2,x2:12,z2:2,radius:.3});
 const farSegment=Object.freeze({x1:1200,z1:1200,x2:1300,z2:1200,radius:.3});
 const nearCircle=Object.freeze({x:65,z:8,radius:1});
 const farCircle=Object.freeze({x:-900,z:700,radius:2});
 const grid=createCollisionSpatialGrid({segments:[nearSegment,farSegment],circles:[nearCircle,farCircle]});
 const found=[];
 forEachNearbyCollision(grid,63.8,2,(item,kind)=>found.push([item,kind]));
 assert.ok(found.some(([item,kind])=>item===nearSegment&&kind==='segment'));
 assert.ok(found.some(([item,kind])=>item===nearCircle&&kind==='circle'));
 assert.ok(!found.some(([item])=>item===farSegment||item===farCircle));
 assert.equal(grid.segmentCount,2);
 assert.equal(grid.circleCount,2);
});

test('handles negative coordinates, cell boundaries and long global colliders without omissions',()=>{
 const boundary=Object.freeze({x1:64.1,z1:-1,x2:64.1,z2:1,radius:.5});
 const negative=Object.freeze({x:-64,z:-64,radius:.5});
 const long=Object.freeze({x1:-10000,z1:0,x2:10000,z2:0,radius:.2});
 const grid=createCollisionSpatialGrid({segments:[boundary,long],circles:[negative]},{cellSize:64,maxCellsPerCollider:4});
 const found=[];
 forEachNearbyCollision(grid,63.7,0,(item,kind)=>found.push([item,kind]));
 assert.ok(found.some(([item])=>item===boundary));
 assert.ok(found.some(([item])=>item===long));
 assert.ok(grid.globalSegments.includes(long));
 const negativeFound=[];
 forEachNearbyCollision(grid,-64,-64,(item)=>negativeFound.push(item));
 assert.ok(negativeFound.includes(negative));
});

test('deduplicates colliders that overlap several queried cells',()=>{
 const segment=Object.freeze({x1:60,z1:60,x2:68,z2:68,radius:1});
 const grid=createCollisionSpatialGrid({segments:[segment]});
 const found=[];
 forEachNearbyCollision(grid,64,64,item=>found.push(item));
 assert.equal(found.filter(item=>item===segment).length,1);
});

test('skips malformed records and rejects invalid grid or query configuration',()=>{
 const grid=createCollisionSpatialGrid({segments:[null,{x1:NaN,z1:0,x2:1,z2:1}],circles:[null,{x:0,z:Infinity}]});
 assert.equal(grid.segmentCount,0);
 assert.equal(grid.circleCount,0);
 assert.throws(()=>createCollisionSpatialGrid(null),TypeError);
 assert.throws(()=>createCollisionSpatialGrid({segments:[],circles:[]},{cellSize:2}),RangeError);
 assert.throws(()=>forEachNearbyCollision(grid,NaN,0,()=>{}),TypeError);
 assert.throws(()=>forEachNearbyCollision(grid,0,0,()=>{},{cellRadius:9}),RangeError);
});


test('reports immutable collision broadphase occupancy, overflow and malformed input counts',()=>{
 const localSegment={x1:1,z1:1,x2:10,z2:1,radius:1};
 const longSegment={x1:-1000,z1:0,x2:1000,z2:0,radius:1};
 const localCircle={x:5,z:5,radius:1};
 const grid=createCollisionSpatialGrid({segments:[localSegment,longSegment,{x1:NaN,z1:0,x2:1,z2:1}],circles:[localCircle,{x:NaN,z:0}]},{cellSize:64,maxCellsPerCollider:4});
 const stats=getCollisionSpatialGridStats(grid);
 assert.deepEqual({cellCount:stats.cellCount,segmentCount:stats.segmentCount,circleCount:stats.circleCount,globalSegments:stats.globalSegments,overflowSegments:stats.overflowSegments,invalidSegments:stats.invalidSegments,invalidCircles:stats.invalidCircles,segmentReferences:stats.segmentReferences,circleReferences:stats.circleReferences,maxTotalPerCell:stats.maxTotalPerCell},{cellCount:1,segmentCount:2,circleCount:1,globalSegments:1,overflowSegments:1,invalidSegments:1,invalidCircles:1,segmentReferences:1,circleReferences:1,maxTotalPerCell:2});
 assert.equal(Object.isFrozen(stats),true);assert.equal(getCollisionSpatialGridStats(null),null);assert.throws(()=>getCollisionSpatialGridStats({}),/grid/);
});


test('query views share collider index data but isolate mutable query epochs and dedupe maps',()=>{
 const segment=Object.freeze({x1:0,z1:0,x2:24,z2:0,radius:.2});
 const base=createCollisionSpatialGrid({segments:[segment]});const qa=createCollisionSpatialGridQueryView(base);
 assert.notEqual(qa,base);assert.equal(qa.cells,base.cells);assert.equal(qa.globalSegments,base.globalSegments);assert.notEqual(qa.lastSeen,base.lastSeen);
 forEachNearbyCollision(base,4,0,()=>{});assert.equal(base.queryEpoch,1);assert.equal(qa.queryEpoch,0);
 forEachNearbyCollision(qa,4,0,()=>{});assert.equal(qa.queryEpoch,1);assert.equal(base.queryEpoch,1);
 assert.throws(()=>createCollisionSpatialGridQueryView(null),/grid/);
});
