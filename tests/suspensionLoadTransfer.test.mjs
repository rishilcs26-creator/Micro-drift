import test from 'node:test';
import assert from 'node:assert/strict';
import {stepSuspensionLoadTransfer} from '../src/suspensionLoadTransfer.js';

const sum=values=>values.reduce((total,value)=>total+value,0);

test('load transfer starts from an even static four-corner distribution',()=>{
 const result=stepSuspensionLoadTransfer([.4,.1,.4,.1],undefined,0);
 assert.deepEqual(result.shares,[.25,.25,.25,.25]);
 assert.equal(result.response,0);
});

test('transient load transfer moves progressively toward the target',()=>{
 const target=[.4,.1,.4,.1];
 const first=stepSuspensionLoadTransfer(target,[.25,.25,.25,.25],1/120);
 const second=stepSuspensionLoadTransfer(target,first.shares,1/120);
 assert.ok(first.shares[0]>.25&&first.shares[0]<.4);
 assert.ok(second.shares[0]>first.shares[0]);
 assert.ok(second.shares[1]<first.shares[1]);
});

test('steady-state response converges to the quasi-static load solution',()=>{
 let shares=[.25,.25,.25,.25];
 const target=[.38,.12,.38,.12];
 for(let i=0;i<900;i++)shares=stepSuspensionLoadTransfer(target,shares,1/120).shares;
 target.forEach((value,index)=>assert.ok(Math.abs(shares[index]-value)<1e-8));
});

test('every result remains normalized and above the minimum corner share',()=>{
 for(const target of [[1,0,0,0],[0,.8,.1,.1],[-4,3,NaN,2],[Infinity,0,0,0]]){
  const result=stepSuspensionLoadTransfer(target,[.25,.25,.25,.25],.016,{minShare:.03});
  assert.ok(Math.abs(sum(result.shares)-1)<1e-12);
  assert.ok(result.shares.every(value=>Number.isFinite(value)&&value>=.03));
 }
});

test('invalid and missing inputs fall back to a finite even distribution',()=>{
 const result=stepSuspensionLoadTransfer(null,[NaN,NaN],NaN);
 assert.deepEqual(result.shares,[.25,.25,.25,.25]);
 assert.equal(result.settlingError,0);
});

test('response time constant controls transfer rate without overshoot',()=>{
 const target=[.4,.1,.4,.1],previous=[.25,.25,.25,.25];
 const slow=stepSuspensionLoadTransfer(target,previous,1/120,{timeConstant:.2});
 const fast=stepSuspensionLoadTransfer(target,previous,1/120,{timeConstant:.02});
 assert.ok(fast.shares[0]>slow.shares[0]);
 assert.ok(fast.shares[0]<target[0]);
});

test('zero time step preserves previous normalized loads',()=>{
 const previous=[.3,.2,.4,.1];
 const result=stepSuspensionLoadTransfer([.1,.4,.1,.4],previous,0);
 previous.forEach((value,index)=>assert.ok(Math.abs(result.shares[index]-value)<1e-12));
});
