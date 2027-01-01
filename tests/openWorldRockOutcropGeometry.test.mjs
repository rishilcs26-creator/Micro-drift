import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRockOutcropGeometryData} from '../src/openWorldRockOutcropGeometry.js';

test('stratified rock geometry is deterministic and contains indexed faceted rings',()=>{
 const a=createOpenWorldRockOutcropGeometryData({seed:17}),b=createOpenWorldRockOutcropGeometryData({seed:17});
 assert.deepEqual(a,b);
 assert.equal(a.vertexCount,5*10+2);
 assert.equal(a.positions.length,a.vertexCount*3);
 assert.equal(a.colors.length,a.vertexCount*3);
 assert.ok(a.triangleCount>70&&a.indices.length===a.triangleCount*3);
 for(const value of a.positions)assert.ok(Number.isFinite(value));
 for(const value of a.colors)assert.ok(Number.isFinite(value)&&value>=0&&value<=1);
 for(const index of a.indices)assert.ok(index<a.vertexCount);
});

test('rock geometry exposes distinct weathered strata and seeded silhouette variation',()=>{
 const a=createOpenWorldRockOutcropGeometryData({seed:3}),b=createOpenWorldRockOutcropGeometryData({seed:4});
 assert.notDeepEqual(a.positions,b.positions);
 const colorBands=new Set(Array.from({length:a.vertexCount},(_,i)=>a.colors.slice(i*3,i*3+3).map(v=>Math.round(v*100)).join(',')));
 assert.ok(colorBands.size>8);
});

test('rock geometry rejects unsafe tessellation and ring settings',()=>{
 assert.throws(()=>createOpenWorldRockOutcropGeometryData({radialSegments:4}),RangeError);
 assert.throws(()=>createOpenWorldRockOutcropGeometryData({ringCount:3}),RangeError);
 assert.throws(()=>createOpenWorldRockOutcropGeometryData({seed:1.5}),RangeError);
});
