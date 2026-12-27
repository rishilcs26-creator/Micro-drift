import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldStuntPlan} from '../src/openWorldStunts.js';

test('free roam gets four separate stunt pads in the authored off-road pockets',()=>{
 const sites=[{x:-100,z:-80},{x:100,z:-80},{x:-100,z:80},{x:100,z:80}];
 const ramps=createOpenWorldStuntPlan(sites);
 assert.equal(ramps.length,4);assert.equal(new Set(ramps.map(r=>r.id)).size,4);
 assert.deepEqual(ramps.map(r=>[r.x,r.z]),sites.map(p=>[p.x,p.z]));
 assert.ok(ramps.every(r=>Number.isFinite(r.yaw)&&r.radius>0&&r.clearance>0));
});
test('stunt approach lanes face each pad and stay offset from its centre',()=>{
 const ramps=createOpenWorldStuntPlan([{x:0,z:0},{x:100,z:0},{x:0,z:100},{x:-100,z:0}]);
 for(const ramp of ramps)assert.ok(Math.hypot(ramp.x-ramp.approachX,ramp.z-ramp.approachZ)>=13.9);
});
test('stunt planner rejects incomplete pocket layouts',()=>assert.throws(()=>createOpenWorldStuntPlan([]),/Four/));


test('stunt planner rejects pockets with non-finite coordinates',()=>{
 assert.throws(()=>createOpenWorldStuntPlan([
  {x:0,z:0},{x:100,z:0},{x:0,z:100},{x:Number.NaN,z:-100}
 ]),/finite coordinates/);
});

test('stunt planner rejects overlapping pocket centres',()=>{
 assert.throws(()=>createOpenWorldStuntPlan([
  {x:0,z:0},{x:100,z:0},{x:0,z:100},{x:0,z:0}
 ]),/distinct pockets/);
});
