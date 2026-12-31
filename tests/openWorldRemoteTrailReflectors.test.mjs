import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {createOpenWorldRemoteTrailReflectorPlan} from '../src/openWorldRemoteTrailReflectors.js';
import {createOpenWorldRoadReflectorColliders} from '../src/openWorldRoadReflectorCollision.js';

test('eight remote access trails receive deterministic paired reflective edge markers on every destination',()=>{
 for(const map of Object.values(MAPS)){
  const {roads}=buildOpenWorldGeometry(map);
  const plan=createOpenWorldRemoteTrailReflectorPlan(buildOpenWorldGeometry(map).ribbons,{seed:Object.keys(MAPS).indexOf(map.id)+593});
  assert.equal(plan.trailCount,8,map.id+' remote trail count');
  assert.equal(plan.roadCount,8,map.id+' reflector-covered trail count');
  assert.ok(plan.count>=80&&plan.count<=256,map.id+' marker budget');
  assert.ok(plan.posts.every(post=>Number.isFinite(post.x)&&Number.isFinite(post.z)&&Number.isFinite(post.yaw)));
  assert.deepEqual(plan,createOpenWorldRemoteTrailReflectorPlan(buildOpenWorldGeometry(map).ribbons,{seed:Object.keys(MAPS).indexOf(map.id)+593}));
  for(let i=0;i<8;i++)assert.ok(plan.posts.some(post=>post.roadIndex===i),map.id+' trail '+i+' receives reflectors');
  assert.ok(plan.posts.some(post=>post.side===-1)&&plan.posts.some(post=>post.side===1));
  const colliders=createOpenWorldRoadReflectorColliders(plan,{maxPosts:512});
  assert.equal(colliders.circles.length,plan.count);
 }
});

test('remote trail reflector planner rejects missing trails and invalid marker budgets',()=>{
 assert.throws(()=>createOpenWorldRemoteTrailReflectorPlan([]),TypeError);
 assert.throws(()=>createOpenWorldRemoteTrailReflectorPlan([], {spacing:10}),RangeError);
});
