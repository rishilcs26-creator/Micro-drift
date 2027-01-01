import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainStreamPoolPlan} from '../src/openWorldMountainStreamPools.js';
import {sampleContinuousMountainBeltSurface} from '../src/openWorldMountainSurface.js';
const surfacePlan={innerRadius:1,outerRadius:1000,radialSegments:4,angularSegments:48,positions:Array.from({length:5*49},(_,i)=>{const r=Math.floor(i/49),a=i%49,rad=1+999*r/4,angle=a/48*Math.PI*2;return [Math.cos(angle)*rad,20+Math.sin(angle*3)*8,Math.sin(angle)*rad];}).flat()};
const paths=Array.from({length:4},(_,k)=>({width:5,points:Array.from({length:11},(_,i)=>({x:i*24,y:50+Math.abs(i-6)*.8+k,z:k*120+Math.sin(i*.3)*5}))}));
const args={paths,seed:8};
test('widens stream low points into bounded pools',()=>{const p=createMountainStreamPoolPlan(args);assert.equal(p.poolCount,4);assert.ok(p.pools.every(x=>x.rx>=11&&x.rx<=24&&x.rz<x.rx));assert.ok(p.waterPositions.length>0&&p.shorePositions.length>0);});
test('pool centres follow the lowest sampled stream point',()=>{const p=createMountainStreamPoolPlan(args);assert.equal(p.pools[0].x,paths[0].points[6].x);assert.equal(p.pools[0].y,paths[0].points[6].y);});
test('is deterministic and respects pool caps',()=>{assert.deepEqual(createMountainStreamPoolPlan(args),createMountainStreamPoolPlan(args));assert.equal(createMountainStreamPoolPlan({...args,maxPools:2}).poolCount,2);});
test('samples three irregular bank rings against the terrain datum',()=>{const p=createMountainStreamPoolPlan({...args,terrainHeightAt:(x,z)=>18+Math.sin(x*.013)*2+Math.cos(z*.009)*3});assert.equal(p.shoreRingCount,3);assert.ok(p.sampledBankVertices>0);assert.equal(p.invalidBankSamples,0);const ys=p.shorePositions.filter((_,i)=>i%3===1);assert.ok(Math.max(...ys)-Math.min(...ys)>1);assert.ok(p.shoreIndices.length>0);});
test('invalid terrain samples use a finite fallback and are counted',()=>{const p=createMountainStreamPoolPlan({...args,terrainHeightAt:()=>NaN});assert.ok(p.invalidBankSamples>0);assert.ok(p.shorePositions.every(Number.isFinite));});
test('rejects invalid settings and safely skips malformed paths',()=>{assert.throws(()=>createMountainStreamPoolPlan({...args,maxRadius:90}),RangeError);assert.throws(()=>createMountainStreamPoolPlan({...args,segments:4}),RangeError);assert.throws(()=>createMountainStreamPoolPlan({...args,terrainHeightAt:1}),RangeError);assert.equal(createMountainStreamPoolPlan({...args,paths:[{}]}).poolCount,0);});

test('pool shore rings conform directly to exact mountain mesh facets',()=>{const p=createMountainStreamPoolPlan({...args,terrainSurfacePlan:surfacePlan});assert.ok(p.terrainSurfaceSampleCount>0);assert.equal(p.invalidBankSamples,0);for(let i=0;i<p.shorePositions.length;i+=3){const s=sampleContinuousMountainBeltSurface(surfacePlan,p.shorePositions[i],p.shorePositions[i+2]);if(s)assert.ok(Math.abs(p.shorePositions[i+1]-s.height)<20);}});
