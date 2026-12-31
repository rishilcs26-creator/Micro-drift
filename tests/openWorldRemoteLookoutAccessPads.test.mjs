import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRemoteLookoutAccessPads} from '../src/openWorldRemoteLookoutAccessPads.js';

test('each remote lookout receives a deterministic ground-following apron that meets its trail and deck',()=>{
 const stops=Array.from({length:8},(_,i)=>({kind:'remote-lookout',x:300+i*220,z:-450,yaw:i*.13,side:i%2?1:-1,trailX:280+i*220,trailZ:-430,trailWidth:6.2,accessGap:4+i,remoteTrailIndex:i,remoteTrailName:'Lookout '+i}));
 const plan=createOpenWorldRemoteLookoutAccessPads({stops});
 assert.equal(plan.count,8);assert.equal(plan.pads.length,8);
 assert.deepEqual(plan,createOpenWorldRemoteLookoutAccessPads({stops}));
 for(const pad of plan.pads){
  assert.ok(pad.width>=5&&pad.width<=10);
  assert.ok(pad.length>=5&&pad.length<=30);
  assert.ok(pad.segments>=1);
  assert.ok(Number.isFinite(pad.x)&&Number.isFinite(pad.z)&&Number.isFinite(pad.yaw));
 }
});

test('access apron planner ignores inner and settlement stops and rejects malformed remote geometry',()=>{
 const valid={kind:'remote-lookout',x:20,z:30,yaw:0,side:1,trailX:0,trailZ:0,trailWidth:6,accessGap:5};
 const plan=createOpenWorldRemoteLookoutAccessPads({stops:[{kind:'scenic-stop'},valid]});
 assert.equal(plan.count,1);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessPads({stops:[{...valid,accessGap:31}]}),RangeError);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessPads({stops:[],width:4}),RangeError);
});
