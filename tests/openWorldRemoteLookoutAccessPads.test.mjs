import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRemoteLookoutAccessPads} from '../src/openWorldRemoteLookoutAccessPads.js';

const stops=Array.from({length:8},(_,i)=>({kind:'remote-lookout',x:300+i*220,z:-450,yaw:i*.13,side:i%2?1:-1,trailX:280+i*220,trailZ:-430,trailWidth:6.2,accessGap:4+i,remoteTrailIndex:i,remoteTrailName:'Lookout '+i}));

test('remote lookout aprons become bounded deterministic terrain-following segments',()=>{
 const terrainHeightAt=(x,z)=>x*.018+z*.011;
 const plan=createOpenWorldRemoteLookoutAccessPads({stops,terrainHeightAt});
 assert.equal(plan.count,8);assert.equal(plan.pads.length,8);
 assert.ok(plan.segmentCount>=plan.count);
 assert.deepEqual(plan,createOpenWorldRemoteLookoutAccessPads({stops,terrainHeightAt}));
 for(const pad of plan.pads){
  assert.ok(pad.width>=5&&pad.width<=10);
  assert.ok(pad.length>=5&&pad.length<=30);
  assert.ok(pad.segments.length>=1);
  assert.ok(pad.segments.every(s=>[s.x,s.z,s.y,s.pitch,s.roll,s.yaw].every(Number.isFinite)));
 }
 assert.ok(plan.pads[0].segments[0].pitch<0,'rising terrain along the apron must tilt its far edge upward');
});

test('flat terrain keeps apron segments level and malformed samples use finite fallbacks',()=>{
 const flat=createOpenWorldRemoteLookoutAccessPads({stops:stops.slice(0,1),terrainHeightAt:()=>12});
 assert.ok(flat.pads[0].segments.every(s=>s.y===12&&s.pitch===0&&s.roll===0));
 const invalid=createOpenWorldRemoteLookoutAccessPads({stops:stops.slice(0,1),terrainHeightAt:()=>NaN});
 assert.ok(invalid.invalidTerrainSamples>0);
 assert.ok(invalid.pads[0].segments.every(s=>[s.y,s.pitch,s.roll].every(Number.isFinite)));
});

test('access apron planner ignores inner and settlement stops and rejects malformed remote geometry',()=>{
 const valid={kind:'remote-lookout',x:20,z:30,yaw:0,side:1,trailX:0,trailZ:0,trailWidth:6,accessGap:5};
 const plan=createOpenWorldRemoteLookoutAccessPads({stops:[{kind:'scenic-stop'},valid]});
 assert.equal(plan.count,1);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessPads({stops:[{...valid,accessGap:31}]}),RangeError);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessPads({stops:[],width:4}),RangeError);
 assert.throws(()=>createOpenWorldRemoteLookoutAccessPads({stops:[],terrainHeightAt:12}),TypeError);
});
