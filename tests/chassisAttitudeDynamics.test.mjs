import test from 'node:test';
import assert from 'node:assert/strict';
import {stepChassisAttitude} from '../src/chassisAttitudeDynamics.js';

test('critically damped response moves toward a fixed target without overshoot',()=>{
 let state={angle:0,rate:0};
 for(let i=0;i<360;i++){
  state=stepChassisAttitude(state.angle,state.rate,.16,1/120);
  assert.ok(state.angle>=-1e-12&&state.angle<=.16+1e-9);
 }
 assert.ok(Math.abs(state.angle-.16)<1e-5);
 assert.ok(Math.abs(state.rate)<1e-4);
});

test('closed-form response is frame-step invariant for a constant target',()=>{
 const run=(dt,count)=>{let s={angle:0,rate:0};for(let i=0;i<count;i++)s=stepChassisAttitude(s.angle,s.rate,.12,dt);return s;};
 const a=run(1/30,30),b=run(1/60,60),c=run(1/120,120);
 for(const key of ['angle','rate']){assert.ok(Math.abs(a[key]-b[key])<1e-10);assert.ok(Math.abs(b[key]-c[key])<1e-10);}
});

test('opposite pitch and roll targets produce independent signed responses',()=>{
 const pitch=stepChassisAttitude(0,0,.1,1/60);
 const roll=stepChassisAttitude(0,0,-.08,1/60);
 assert.ok(pitch.angle>0&&roll.angle<0);
});

test('zero step preserves bounded state and rate',()=>{
 const result=stepChassisAttitude(.04,-.3,-.1,0);
 assert.equal(result.angle,.04);
 assert.equal(result.rate,-.3);
});

test('large frame deltas remain stable and bounded',()=>{
 const result=stepChassisAttitude(.2,9,-.2,1,{maxAngle:.18,maxRate:1.8});
 assert.ok(Number.isFinite(result.angle)&&Number.isFinite(result.rate));
 assert.ok(Math.abs(result.angle)<=.18&&Math.abs(result.rate)<=1.8);
});

test('invalid values use safe defaults',()=>{
 const result=stepChassisAttitude(NaN,Infinity,NaN,NaN);
 assert.deepEqual(result,{angle:0,rate:0,target:0});
});

test('frequency controls response speed without introducing overshoot',()=>{
 const slow=stepChassisAttitude(0,0,.15,1/60,{naturalFrequency:3});
 const fast=stepChassisAttitude(0,0,.15,1/60,{naturalFrequency:12});
 assert.ok(fast.angle>slow.angle);
 assert.ok(fast.angle<.15&&slow.angle<.15);
});
