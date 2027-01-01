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

test('variable ring counts retain ordered strata from base to crown',()=>{
 const data=createOpenWorldRockOutcropGeometryData({seed:8,radialSegments:12,ringCount:8});
 const ringHeights=[];
 for(let ring=0;ring<data.ringCount;ring++){
  let sum=0;for(let i=0;i<data.radialSegments;i++)sum+=data.positions[(ring*data.radialSegments+i)*3+1];
  ringHeights.push(sum/data.radialSegments);
 }
 for(let i=1;i<ringHeights.length;i++)assert.ok(ringHeights[i]>ringHeights[i-1]);
});

test('fractured weathering seams create narrow radial notches and darker mineral channels',()=>{
 const data=createOpenWorldRockOutcropGeometryData({seed:29,radialSegments:20,ringCount:6});
 let notchedRings=0;
 for(let ring=0;ring<data.ringCount;ring++){
  const radii=[],luminance=[];
  for(let i=0;i<data.radialSegments;i++){
   const v=ring*data.radialSegments+i,px=data.positions[v*3],pz=data.positions[v*3+2];
   radii.push(Math.hypot(px,pz));
   const c=data.colors.slice(v*3,v*3+3);luminance.push(c[0]*.2126+c[1]*.7152+c[2]*.0722);
  }
  const sorted=[...radii].sort((a,b)=>a-b),median=sorted[Math.floor(sorted.length/2)],minIndex=radii.indexOf(Math.min(...radii));
  if(radii[minIndex]<median*.88&&luminance[minIndex]<luminance.reduce((a,b)=>a+b,0)/luminance.length*.9)notchedRings++;
 }
 assert.ok(notchedRings>=3,'multiple strata should carry darkened fracture channels');
});
test('cross-cutting mineral veins form coherent dark channels through the rock strata',()=>{
 const data=createOpenWorldRockOutcropGeometryData({seed:41,radialSegments:20,ringCount:6});
 const ringMinima=[];
 for(let ring=0;ring<data.ringCount;ring++){
  const luminance=[];
  for(let i=0;i<data.radialSegments;i++){
   const v=ring*data.radialSegments+i;
   const r=data.colors[v*3],g=data.colors[v*3+1],b=data.colors[v*3+2];
   luminance.push(r*.2126+g*.7152+b*.0722);
  }
  const sorted=[...luminance].sort((a,b)=>a-b);
  ringMinima.push(sorted[0]<sorted[Math.floor(sorted.length/2)]*.82);
 }
 assert.ok(ringMinima.filter(Boolean).length>=4,'mineral veins should cross at least four strata');
});
