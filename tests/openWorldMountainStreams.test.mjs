import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createMountainStreamPlan,auditMountainStreamFlow} from '../src/openWorldMountainStreams.js';
import {createContinuousMountainBeltPlan} from '../src/openWorldMountainBelt.js';
import {createDistantMountainRangePlan} from '../src/openWorldDistantMountains.js';
import {MAPS} from '../src/maps.js';
const angularSegments=48,radialSegments=8,innerRadius=1000,outerRadius=2600;
const terrain=Array.from({length:radialSegments+1},(_,ri)=>Array.from({length:angularSegments+1},(_,ai)=>{const r=innerRadius+(outerRadius-innerRadius)*ri/radialSegments,a=ai/angularSegments*Math.PI*2;return[Math.cos(a)*r,55+Math.cos(a*4)*15+ri*.3,Math.sin(a)*r];})).flat(2);
const args={terrain,angularSegments,radialSegments,innerRadius,outerRadius,streamCount:4};
test('routes four deterministic streams from higher interior sources to lower radial outlets',()=>{
 const p=createMountainStreamPlan(args);assert.equal(p.streamCount,4);assert.equal(p.paths.length,4);assert.ok(p.paths.every(path=>path.points.length>=3));
 for(const path of p.paths){assert.equal(path.flowDirection,1);assert.ok(path.netDrop>.01);assert.ok(path.source.y>path.outlet.y);const radius=Math.hypot(path.outlet.x,path.outlet.z);assert.ok(Math.abs(radius-innerRadius)<1e-6||Math.abs(radius-outerRadius)<1e-6);}
 assert.equal(p.vertexCount,p.paths.reduce((n,path)=>n+path.points.length*2,0));assert.equal(p.indices.length,p.triangleCount*3);
});
test('keeps stream positions finite and water lifted above sampled channel vertices',()=>{const p=createMountainStreamPlan(args);for(const path of p.paths)for(const point of path.points)assert.ok(Number.isFinite(point.x)&&Number.isFinite(point.y)&&Number.isFinite(point.z)&&point.y>.32);});
test('is deterministic for the same terrain and settings',()=>assert.deepEqual(createMountainStreamPlan(args),createMountainStreamPlan(args)));
test('rejects invalid terrain and unsafe stream settings',()=>{assert.throws(()=>createMountainStreamPlan({terrain:[]}),RangeError);assert.throws(()=>createMountainStreamPlan({...args,streamCount:99}),RangeError);assert.throws(()=>createMountainStreamPlan({...args,width:50}),RangeError);});
test('generated routes have no uphill reversals and terminate at a downhill outlet',()=>{const p=createMountainStreamPlan(args),audit=auditMountainStreamFlow(p.paths,{maxUphillGrade:.08,minNetDrop:.01,fallThreshold:4.5});assert.equal(audit.pathCount,4);assert.equal(audit.violationCount,0);assert.equal(audit.uphillSegmentCount,0);assert.ok(audit.paths.every(path=>path.hasDownhillOutlet&&path.netDrop>.01));});
test('all eleven destination mountain belts produce four downhill stream outlets',()=>{
 for(const [mapIndex,mapId] of Object.keys(MAPS).entries()){
  const mountainPlan=createDistantMountainRangePlan({seed:mapIndex+307,layers:3,peaksPerLayer:36,innerRadius:1650,layerSpacing:520,minHeight:145,maxHeight:360});
  const belt=createContinuousMountainBeltPlan({peaks:mountainPlan.peaks,innerRadius:1350,outerRadius:3650,angularSegments:192,radialSegments:20,baseHeight:18,radialSpread:310,angularSpread:1.15,geologyAmplitude:9,foothillLift:34,foothillStart:.025,foothillEnd:.56,valleyDepth:11});
  const streams=createMountainStreamPlan({terrain:belt.positions,innerRadius:1350,outerRadius:3650,angularSegments:192,radialSegments:20,streamCount:4,seed:mapIndex+4409});
  const audit=auditMountainStreamFlow(streams.paths,{maxUphillGrade:.08,minNetDrop:.01,fallThreshold:4.5});
  assert.equal(audit.pathCount,4,mapId+' path count');assert.equal(audit.violationCount,0,mapId+' water violations');assert.equal(audit.uphillSegmentCount,0,mapId+' uphill segments');
 }
});
test('does not render a guessed stream when no downhill outlet exists',()=>{const flatTerrain=Array.from({length:radialSegments+1},(_,r)=>Array.from({length:angularSegments+1},(_,a)=>{const angle=a/angularSegments*Math.PI*2,radius=innerRadius+(outerRadius-innerRadius)*r/radialSegments;return[Math.cos(angle)*radius,10,Math.sin(angle)*radius];})).flat(2);const plan=createMountainStreamPlan({...args,terrain:flatTerrain});assert.equal(plan.streamCount,0);assert.equal(plan.unroutedCount,4);assert.equal(plan.positions.length,0);const audit=auditMountainStreamFlow(plan.paths);assert.equal(audit.pathCount,4);assert.equal(audit.unroutedCount,4);assert.equal(audit.violationCount,4);assert.ok(audit.paths.every(path=>path.hasDownhillOutlet===false));});
test('water-flow audit measures uphill reversals and outlet direction on external paths',()=>{
 const paths=[{id:'good',flowDirection:1,points:[{x:0,y:12,z:0},{x:0,y:10,z:10},{x:0,y:8,z:20}]},{id:'reversal',flowDirection:1,points:[{x:0,y:10,z:0},{x:0,y:8,z:10},{x:0,y:9,z:20}]},{id:'no-outlet',flowDirection:1,points:[{x:0,y:8,z:0},{x:0,y:10,z:10}]}];
 const audit=auditMountainStreamFlow(paths,{maxUphillGrade:.08,minNetDrop:.01,fallThreshold:4.5});assert.equal(audit.pathCount,3);assert.equal(audit.uphillSegmentCount,2);assert.equal(audit.violationCount,2);assert.ok(Math.abs(audit.maxUphillGrade-.2)<1e-9);assert.equal(audit.paths[0].hasDownhillOutlet,true);assert.equal(audit.paths[2].hasDownhillOutlet,false);
});
test('water-flow audit rejects invalid thresholds and safely skips malformed paths',()=>{assert.throws(()=>auditMountainStreamFlow([],{maxUphillGrade:-1}),RangeError);const audit=auditMountainStreamFlow([{points:[{x:0,y:0,z:0},null]}]);assert.equal(audit.pathCount,1);assert.equal(audit.unroutedCount,1);assert.equal(audit.violationCount,1);});
test('runtime audits downhill stream flow and binds per-vertex flow vectors into the shader',async()=>{const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/auditMountainStreamFlow\(streamPlan\.paths/);assert.match(main,/aMountainStreamFlowDirection/);assert.match(main,/streamAlong\*uStreamScale-uStreamTime/);});

test('stream water mesh opens a culvert gap where a mapped road crosses a channel',()=>{
 const baseline=createMountainStreamPlan(args);
 const points=baseline.paths[0].points;
 const a=points[3],b=points[4],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
 const road={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,yaw:Math.atan2(dx,dz),length:length+24,width:28};
 const carved=createMountainStreamPlan({...args,roads:[road],roadClearance:12});
 assert.deepEqual(carved.paths,baseline.paths,'road clearance should not perturb the deterministic channel path');
 assert.ok(carved.triangleCount<baseline.triangleCount,'water triangles crossing the road envelope must be omitted');
});
test('rejects malformed stream road descriptors',()=>assert.throws(()=>createMountainStreamPlan({...args,roads:[{x:0,z:0}]}),RangeError));
