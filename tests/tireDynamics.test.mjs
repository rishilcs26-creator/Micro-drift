import test from 'node:test';
import assert from 'node:assert/strict';
import {distributeDynamicWheelLoads,calculateLoadSensitiveGrip} from '../src/tireDynamics.js';

const sum=values=>values.reduce((total,value)=>total+value,0);
const near=(actual,expected,tolerance=1e-12)=>assert.ok(Math.abs(actual-expected)<=tolerance,`expected ${actual} to be within ${tolerance} of ${expected}`);

test('wheel-load distribution conserves total normal load across the four tyres',()=>{
 for(const [ax,ay] of [[0,0],[3,0],[-3,0],[0,4],[0,-4],[3,4],[-3,-4]]){
  const loads=distributeDynamicWheelLoads(ax,ay);
  assert.equal(loads.length,4);
  assert.ok(Object.isFrozen(loads));
  assert.ok(loads.every(value=>Number.isFinite(value)&&value>0));
  near(sum(loads),1);
 }
});

test('longitudinal and lateral load transfer mirror cleanly when acceleration changes sign',()=>{
 const forward=distributeDynamicWheelLoads(4,0);
 const braking=distributeDynamicWheelLoads(-4,0);
 near(forward[0]+forward[2],braking[1]+braking[3]);
 near(forward[1]+forward[3],braking[0]+braking[2]);
 const left=distributeDynamicWheelLoads(0,4);
 const right=distributeDynamicWheelLoads(0,-4);
 near(left[0]+left[1],right[2]+right[3]);
 near(left[2]+left[3],right[0]+right[1]);
});

test('invalid vehicle geometry options fall back to stable defaults',()=>{
 const baseline=distributeDynamicWheelLoads(2.5,-3.2);
 for(const options of [null,undefined,42,'bad',[],{wheelbase:0,trackWidth:-1,gravity:NaN,cgHeight:Infinity}]){
  const loads=distributeDynamicWheelLoads(2.5,-3.2,options);
  assert.ok(loads.every(Number.isFinite));
  near(sum(loads),1);
 }
 assert.deepEqual(distributeDynamicWheelLoads(2.5,-3.2,null),baseline);
});

test('load-sensitive grip is neutral for equal loads and bounded for extreme transfer',()=>{
 near(calculateLoadSensitiveGrip([.25,.25,.25,.25]),1);
 for(const loads of [[.97,.01,.01,.01],[.01,.97,.01,.01],[0,0,0,0],[NaN,Infinity,-1,.25]]){
  const grip=calculateLoadSensitiveGrip(loads);
  assert.ok(Number.isFinite(grip)&&grip>=.72&&grip<=1.12);
 }
});

test('load-sensitive grip is invariant to proportional load scaling',()=>{
 const loads=[.1,.2,.3,.4];
 near(calculateLoadSensitiveGrip(loads),calculateLoadSensitiveGrip(loads.map(value=>value*8)));
});
