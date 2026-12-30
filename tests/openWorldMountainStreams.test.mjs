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

test('builds bounded paired foam ribbons with deterministic color variation',()=>{
 const p=createMountainStreamPlan(args);
 assert.equal(p.foamVertexCount,p.streamCount*2*(radialSegments+1)*2);
 assert.equal(p.foamColors.length,p.foamVertexCount*3);
 assert.equal(p.foamIndices.length,p.foamTriangleCount*3);
 assert.ok(p.foamTriangleCount>0);
 assert.ok(p.foamColors.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 assert.deepEqual(p.foamPositions,createMountainStreamPlan(args).foamPositions);
 assert.deepEqual(p.foamColors,createMountainStreamPlan(args).foamColors);
});
