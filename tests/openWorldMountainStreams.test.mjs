import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainStreamPlan} from '../src/openWorldMountainStreams.js';
const angularSegments=48,radialSegments=8,innerRadius=1000,outerRadius=2600;
const terrain=Array.from({length:(radialSegments+1)},(_,ri)=>ri).flatMap(ri=>Array.from({length:angularSegments+1},(_,ai)=>{const r=innerRadius+(outerRadius-innerRadius)*ri/radialSegments,a=ai/angularSegments*Math.PI*2;return[Math.cos(a)*r,55+Math.cos(a*4)*15+ri*.3,Math.sin(a)*r];})).flat(2);
const args={terrain,angularSegments,radialSegments,innerRadius,outerRadius,streamCount:4};
test('traces bounded streams along the supplied terrain grid',()=>{const p=createMountainStreamPlan(args);assert.equal(p.streamCount,4);assert.equal(p.paths[0].points.length,radialSegments+1);assert.equal(p.vertexCount,4*(radialSegments+1)*2);assert.equal(p.indices.length,p.triangleCount*3);});
test('keeps stream positions finite and above terrain',()=>{const p=createMountainStreamPlan(args);for(const path of p.paths)for(const point of path.points)assert.ok(Number.isFinite(point.x)&&Number.isFinite(point.y)&&Number.isFinite(point.z)&&point.y>.32);});
test('is deterministic for the same terrain and settings',()=>assert.deepEqual(createMountainStreamPlan(args),createMountainStreamPlan(args)));
test('rejects invalid terrain and unsafe stream settings',()=>{assert.throws(()=>createMountainStreamPlan({terrain:[]}),RangeError);assert.throws(()=>createMountainStreamPlan({...args,streamCount:99}),RangeError);assert.throws(()=>createMountainStreamPlan({...args,width:50}),RangeError);});

test('provides paired vertex flow distances that increase along each channel',()=>{
 const p=createMountainStreamPlan(args);
 assert.equal(p.flowDistances.length,p.vertexCount);
 const verticesPerPath=(radialSegments+1)*2;
 for(let path=0;path<p.streamCount;path++){
  const values=p.flowDistances.slice(path*verticesPerPath,(path+1)*verticesPerPath);
  for(let i=0;i<values.length;i+=2){
   assert.equal(values[i],values[i+1]);
   if(i>0)assert.ok(values[i]>=values[i-2]);
  }
  assert.ok(values.at(-1)>values[0]);
 }
});


test('provides signed paired side coordinates for bank-aware shading',()=>{
 const p=createMountainStreamPlan(args);
 assert.equal(p.sideCoordinates.length,p.vertexCount);
 for(let i=0;i<p.sideCoordinates.length;i+=2){assert.equal(p.sideCoordinates[i],-1);assert.equal(p.sideCoordinates[i+1],1);}
});

test('encodes bounded slope-driven flow energy on paired stream vertices',()=>{
 const p=createMountainStreamPlan(args);
 assert.equal(p.flowEnergy.length,p.vertexCount);
 for(let i=0;i<p.flowEnergy.length;i+=2){
  assert.equal(p.flowEnergy[i],p.flowEnergy[i+1]);
  assert.ok(p.flowEnergy[i]>=.22&&p.flowEnergy[i]<=1);
 }
});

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
