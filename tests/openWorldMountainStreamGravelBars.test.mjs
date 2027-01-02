import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMountainStreamGravelBarPlan} from '../src/openWorldMountainStreamGravelBars.js';
import {sampleContinuousMountainBeltSurface} from '../src/openWorldMountainSurface.js';
const angularSegments=96,radialSegments=16,innerRadius=100,outerRadius=300;
const terrain=[];
for(let r=0;r<=radialSegments;r++)for(let a=0;a<=angularSegments;a++){const radius=innerRadius+(outerRadius-innerRadius)*r/radialSegments,angle=a/angularSegments*Math.PI*2;terrain.push(Math.cos(angle)*radius,28,Math.sin(angle)*radius);}
const surfacePlan={positions:terrain,angularSegments,radialSegments,innerRadius,outerRadius};
const points=Array.from({length:28},(_,i)=>{const a=-.23+i*.017,r=205;return{x:Math.cos(a)*r,y:28.32,z:Math.sin(a)*r};});
const paths=[{width:4.8,points}];
const args={paths,terrainSurfacePlan:surfacePlan,maxBars:12,minWidth:2.2,maxWidth:5.5,minLength:5,maxLength:13,seed:41};
test('creates deterministic terrain-conforming stream gravel bars',()=>{const a=createMountainStreamGravelBarPlan(args),b=createMountainStreamGravelBarPlan(args);assert.deepEqual(a,b);assert.ok(a.count>0&&a.count<=12);assert.equal(a.positions.length,a.vertexCount*3);assert.equal(a.colors.length,a.positions.length);assert.equal(a.indices.length,a.triangleCount*3);for(let i=0;i<a.positions.length;i+=3){const s=sampleContinuousMountainBeltSurface(surfacePlan,a.positions[i],a.positions[i+2]);assert.ok(s);assert.ok(Math.abs(a.positions[i+1]-(s.height+.045))<1e-7);}});
test('respects the configured cap and rejects invalid settings',()=>{assert.ok(createMountainStreamGravelBarPlan({...args,maxBars:2}).count<=2);assert.throws(()=>createMountainStreamGravelBarPlan({...args,maxBars:49}),RangeError);assert.throws(()=>createMountainStreamGravelBarPlan({...args,terrainSurfacePlan:null}),RangeError);assert.throws(()=>createMountainStreamGravelBarPlan({...args,maxSlope:0}),RangeError);});
test('rejects stream-margin patches inside road safety envelopes',()=>{const road={x:205,z:0,length:200,width:12,yaw:Math.PI/2};const p=createMountainStreamGravelBarPlan({...args,roads:[road],roadClearance:30});for(const bar of p.bars){const dx=bar.x-road.x,dz=bar.z-road.z,c=Math.cos(road.yaw),s=Math.sin(road.yaw),along=dx*c+dz*s,across=-dx*s+dz*c;assert.ok(Math.abs(along)>=road.length*.5+30||Math.abs(across)>=road.width*.5+30);}});
test('ignores unrouted or malformed stream paths',()=>{const p=createMountainStreamGravelBarPlan({...args,paths:[null,{width:0,points:[]}]});assert.equal(p.count,0);});
test('renderer integrates a single terrain-conforming gravel bar mesh',()=>{const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');assert.match(main,/createMountainStreamGravelBarPlan\(/);assert.match(main,/open-world-mountain-stream-gravel-bars/);assert.match(main,/mountainStreamGravelGeometry/);});
