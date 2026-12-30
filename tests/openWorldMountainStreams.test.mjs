import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createMountainStreamPlan,auditMountainStreamFlow} from '../src/openWorldMountainStreams.js';
const angularSegments=48,radialSegments=8,innerRadius=1000,outerRadius=2600;
const terrain=Array.from({length:(radialSegments+1)},(_,ri)=>ri).flatMap(ri=>Array.from({length:angularSegments+1},(_,ai)=>{const r=innerRadius+(outerRadius-innerRadius)*ri/radialSegments,a=ai/angularSegments*Math.PI*2;return[Math.cos(a)*r,55+Math.cos(a*4)*15+ri*.3,Math.sin(a)*r];})).flat(2);
const args={terrain,angularSegments,radialSegments,innerRadius,outerRadius,streamCount:4};
test('traces bounded streams along the supplied terrain grid',()=>{const p=createMountainStreamPlan(args);assert.equal(p.streamCount,4);assert.equal(p.paths[0].points.length,radialSegments+1);assert.equal(p.vertexCount,4*(radialSegments+1)*2);assert.equal(p.indices.length,p.triangleCount*3);});
test('keeps stream positions finite and above terrain',()=>{const p=createMountainStreamPlan(args);for(const path of p.paths)for(const point of path.points)assert.ok(Number.isFinite(point.x)&&Number.isFinite(point.y)&&Number.isFinite(point.z)&&point.y>.32);});
test('is deterministic for the same terrain and settings',()=>assert.deepEqual(createMountainStreamPlan(args),createMountainStreamPlan(args)));
test('rejects invalid terrain and unsafe stream settings',()=>{assert.throws(()=>createMountainStreamPlan({terrain:[]}),RangeError);assert.throws(()=>createMountainStreamPlan({...args,streamCount:99}),RangeError);assert.throws(()=>createMountainStreamPlan({...args,width:50}),RangeError);});

test('stream current directions point from the higher endpoint toward the lower endpoint',()=>{
 const p=createMountainStreamPlan(args);
 assert.equal(p.flowDirections.length,p.positions.length/3*2);
 for(const path of p.paths){const expected=path.points[0].y>=path.points.at(-1).y?1:-1;assert.equal(path.flowDirection,expected);}
});

test('routes each stream strictly downhill from an interior source to a radial boundary',()=>{const p=createMountainStreamPlan(args);assert.equal(p.streamCount,4);assert.equal(p.unroutedCount,0);for(const path of p.paths){assert.ok(path.points.length>=3);assert.equal(path.flowDirection,1);assert.ok(path.netDrop>.01);assert.ok(path.source.y>path.outlet.y);for(let i=1;i<path.points.length;i++)assert.ok(path.points[i-1].y>path.points[i].y);const radius=Math.hypot(path.outlet.x,path.outlet.z);assert.ok(Math.abs(radius-innerRadius)<1e-6||Math.abs(radius-outerRadius)<1e-6);}});
test('water-flow audit measures uphill reversals and outlet direction',()=>{
 const paths=[
  {id:'good',flowDirection:1,points:[{x:0,y:12,z:0},{x:0,y:10,z:10},{x:0,y:8,z:20}]},
  {id:'reversal',flowDirection:1,points:[{x:0,y:10,z:0},{x:0,y:8,z:10},{x:0,y:9,z:20}]},
  {id:'no-outlet',flowDirection:1,points:[{x:0,y:8,z:0},{x:0,y:10,z:10}]}
 ];
 const audit=auditMountainStreamFlow(paths,{maxUphillGrade:.08,minNetDrop:.01,fallThreshold:4.5});
 assert.equal(audit.pathCount,3);assert.equal(audit.uphillSegmentCount,2);assert.equal(audit.violationCount,2);
 assert.ok(Math.abs(audit.maxUphillGrade-.2)<1e-9);assert.equal(audit.paths[0].hasDownhillOutlet,true);assert.equal(audit.paths[2].hasDownhillOutlet,false);
});

test('water-flow audit rejects invalid thresholds and safely skips malformed paths',()=>{
 assert.throws(()=>auditMountainStreamFlow([],{maxUphillGrade:-1}),RangeError);
 const audit=auditMountainStreamFlow([{points:[{x:0,y:0,z:0},null]}]);assert.equal(audit.pathCount,0);
});

test('runtime audits downhill stream flow and binds per-vertex flow vectors into the shader',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/auditMountainStreamFlow\(streamPlan\.paths/);assert.match(main,/aMountainStreamFlowDirection/);assert.match(main,/streamAlong\*uStreamScale-uStreamTime/);
});
