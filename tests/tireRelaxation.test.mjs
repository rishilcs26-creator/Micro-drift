import test from 'node:test';
import assert from 'node:assert/strict';
import {stepLateralTireForceRelaxation} from '../src/tireRelaxation.js';

test('lateral force follows the exact first-order relaxation response',()=>{
 const result=stepLateralTireForceRelaxation(0,10,10,.01,{relaxationLength:.5,minimumTransportSpeed:1});
 const response=1-Math.exp(-.2);
 assert.ok(Math.abs(result.response-response)<1e-12);
 assert.ok(Math.abs(result.force-10*response)<1e-12);
 assert.ok(Math.abs(result.timeConstant-.05)<1e-12);
});

test('higher transport speed builds the same relaxation length faster in time',()=>{
 const slow=stepLateralTireForceRelaxation(0,10,5,.01,{relaxationLength:.5,minimumTransportSpeed:1});
 const fast=stepLateralTireForceRelaxation(0,10,20,.01,{relaxationLength:.5,minimumTransportSpeed:1});
 assert.ok(fast.force>slow.force);
 assert.ok(fast.timeConstant<slow.timeConstant);
});

test('reverse transport uses absolute speed and produces the same response',()=>{
 const forward=stepLateralTireForceRelaxation(0,10,12,.02,{relaxationLength:.4});
 const reverse=stepLateralTireForceRelaxation(0,10,-12,.02,{relaxationLength:.4});
 assert.ok(Math.abs(forward.force-reverse.force)<1e-12);
});

test('low-speed transport floor avoids a singular time constant',()=>{
 const stopped=stepLateralTireForceRelaxation(0,10,0,.01,{relaxationLength:.4,minimumTransportSpeed:2});
 const creeping=stepLateralTireForceRelaxation(0,10,.1,.01,{relaxationLength:.4,minimumTransportSpeed:2});
 assert.ok(Number.isFinite(stopped.timeConstant));
 assert.ok(stopped.timeConstant>=.2);
 assert.ok(Math.abs(stopped.force-creeping.force)<1e-12);
});

test('zero-step preserves state and force remains inside the current grip capacity',()=>{
 const zero=stepLateralTireForceRelaxation(4,10,10,0,{maxForce:3});
 const limited=stepLateralTireForceRelaxation(8,10,10,.02,{maxForce:3});
 assert.equal(zero.force,3);
 assert.equal(zero.response,0);
 assert.ok(Math.abs(limited.force)<=3);
});

test('invalid values and extreme timing remain finite and bounded',()=>{
 const result=stepLateralTireForceRelaxation(NaN,Infinity,NaN,Infinity,{
  relaxationLength:NaN,minimumTransportSpeed:NaN,maxForce:2
 });
 for(const value of Object.values(result))assert.ok(Number.isFinite(value));
 assert.ok(Math.abs(result.force)<=2);
});

test('repeated substeps converge monotonically without overshoot',()=>{
 let force=0;
 for(let i=0;i<1200;i++){
  const next=stepLateralTireForceRelaxation(force,8,15,1/120,{relaxationLength:.35});
  assert.ok(next.force>=force-1e-12&&next.force<=8+1e-12);
  force=next.force;
 }
 assert.ok(Math.abs(force-8)<1e-9);
});
