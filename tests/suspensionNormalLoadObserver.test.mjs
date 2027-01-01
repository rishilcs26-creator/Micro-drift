import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateSuspensionNormalLoads} from '../src/suspensionNormalLoadObserver.js';

const wheels=(travel=[.0672,.0672,.0672,.0672],velocity=[0,0,0,0])=>travel.map((value,index)=>({travel:value,velocity:velocity[index]}));
const target=()=>[.0672,.0672,.0672,.0672];

test('suspension observer preserves equal static corner loads with no spring residual',()=>{
 const result=estimateSuspensionNormalLoads([.25,.25,.25,.25],wheels(),target());
 assert.deepEqual(result.shares,[.25,.25,.25,.25]);
 assert.deepEqual(result.corrections,[0,0,0,0]);
 assert.equal(result.settlingError,0);
});

test('additional compression at one corner increases that wheel normal-load share',()=>{
 const states=wheels([.09,.0672,.0672,.0672]);
 const result=estimateSuspensionNormalLoads([.25,.25,.25,.25],states,target());
 assert.ok(result.shares[0]>.25);
 assert.ok(result.shares[1]<.25);
 assert.ok(Math.abs(result.shares.reduce((sum,value)=>sum+value,0)-1)<1e-12);
});

test('rebound residual unloads its corner relative to the other tyres',()=>{
 const result=estimateSuspensionNormalLoads([.25,.25,.25,.25],wheels([.05,.0672,.0672,.0672]),target());
 assert.ok(result.shares[0]<.25);
 assert.ok(result.shares[1]>.25);
});

test('compression damper velocity contributes a transient downward wheel-load impulse',()=>{
 const stationary=estimateSuspensionNormalLoads([.25,.25,.25,.25],wheels(),target());
 const moving=estimateSuspensionNormalLoads([.25,.25,.25,.25],wheels(undefined,[.5,0,0,0]),target());
 assert.ok(moving.shares[0]>stationary.shares[0]);
});

test('symmetric four-wheel compression does not invent a left-right or axle load imbalance',()=>{
 const result=estimateSuspensionNormalLoads([.3,.2,.3,.2],wheels([.08,.08,.08,.08]),target());
 assert.deepEqual(result.shares,[.3,.2,.3,.2]);
});

test('observer conserves total normal load and keeps each corner in configured bounds',()=>{
 const result=estimateSuspensionNormalLoads([.25,.25,.25,.25],wheels([.16,.01,.16,.01],[2,-2,2,-2]),target(),{maxCorrection:.2,minShare:.04,maxShare:.55});
 assert.ok(Math.abs(result.shares.reduce((sum,value)=>sum+value,0)-1)<1e-12);
 assert.ok(result.shares.every(value=>value>=.04-1e-12&&value<=.55+1e-12));
});

test('airborne mode bypasses suspension-force corrections',()=>{
 const base=[.4,.1,.4,.1];
 const result=estimateSuspensionNormalLoads(base,wheels([.16,.01,.16,.01],[2,-2,2,-2]),target(),{airborne:true});
 assert.deepEqual(result.shares,base);
 assert.deepEqual(result.corrections,[0,0,0,0]);
});

test('malformed corner telemetry remains finite and falls back safely',()=>{
 const result=estimateSuspensionNormalLoads([NaN,.2,-1,Infinity],[{travel:NaN,velocity:Infinity},null,{},{}],[NaN,.06,0,0]);
 assert.ok(result.shares.every(Number.isFinite));
 assert.ok(result.corrections.every(Number.isFinite));
 assert.ok(Math.abs(result.shares.reduce((sum,value)=>sum+value,0)-1)<1e-12);
});
