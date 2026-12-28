import test from 'node:test';
import assert from 'node:assert/strict';
import {createMountainStreamPoolPlan} from '../src/openWorldMountainStreamPools.js';
const paths=Array.from({length:4},(_,k)=>({width:5,points:Array.from({length:11},(_,i)=>({x:i*24,y:50+Math.abs(i-6)*.8+k,z:k*120+Math.sin(i*.3)*5}))}));
const args={paths,seed:8};
test('widens stream low points into bounded pools',()=>{const p=createMountainStreamPoolPlan(args);assert.equal(p.poolCount,4);assert.ok(p.pools.every(x=>x.rx>=11&&x.rx<=24&&x.rz<x.rx));assert.ok(p.waterPositions.length>0&&p.shorePositions.length>0);});
test('pool centres follow the lowest sampled stream point',()=>{const p=createMountainStreamPoolPlan(args);assert.equal(p.pools[0].x,paths[0].points[6].x);assert.equal(p.pools[0].y,paths[0].points[6].y);});
test('is deterministic and respects pool caps',()=>{assert.deepEqual(createMountainStreamPoolPlan(args),createMountainStreamPoolPlan(args));assert.equal(createMountainStreamPoolPlan({...args,maxPools:2}).poolCount,2);});
test('rejects invalid settings and safely skips malformed paths',()=>{assert.throws(()=>createMountainStreamPoolPlan({...args,maxRadius:90}),RangeError);assert.throws(()=>createMountainStreamPoolPlan({...args,segments:4}),RangeError);assert.equal(createMountainStreamPoolPlan({...args,paths:[{}]}).poolCount,0);});
