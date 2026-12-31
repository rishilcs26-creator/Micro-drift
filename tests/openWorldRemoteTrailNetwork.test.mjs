import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRemoteTrailPlan} from '../src/openWorldRemoteTrailNetwork.js';

const nodes=Array.from({length:8},(_,i)=>({x:Math.cos(.37+i*Math.PI/4)*540,z:Math.sin(.37+i*Math.PI/4)*540}));

test('remote trail network connects every regional node to a closed outer exploration loop',()=>{
 const plan=createOpenWorldRemoteTrailPlan({outerNodes:nodes,seed:23});
 assert.equal(plan.trailCount,8);assert.equal(plan.loopCount,1);assert.equal(plan.paths.length,9);
 const trails=plan.paths.filter(path=>path.kind==='remote-scenic-trail'),loop=plan.paths.find(path=>path.kind==='remote-highland-loop');
 assert.equal(trails.length,8);assert.equal(loop.closed,true);assert.equal(loop.points.length,64);
 for(let i=0;i<trails.length;i++){
  const path=trails[i];
  assert.equal(path.points.length,19);
  assert.deepEqual(path.points[0],[nodes[i].x,nodes[i].z]);
  assert.deepEqual(path.points.at(-1),loop.points[i*8]);
  assert.ok(path.length>300&&path.length<500);
  assert.ok(path.points.every(p=>p.every(Number.isFinite)));
 }
 assert.ok(plan.totalLength>2500);
 assert.ok(plan.bounds.minX>=-600&&plan.bounds.maxX<=600);
 assert.ok(plan.bounds.minZ>=-600&&plan.bounds.maxZ<=600);
});

test('remote trail network is deterministic and seed-distinct',()=>{
 const a=createOpenWorldRemoteTrailPlan({outerNodes:nodes,seed:23}),b=createOpenWorldRemoteTrailPlan({outerNodes:nodes,seed:23}),c=createOpenWorldRemoteTrailPlan({outerNodes:nodes,seed:24});
 assert.deepEqual(a,b);assert.notDeepEqual(a.paths,c.paths);
});

test('remote loop and access trail widths stay within drivable bounds',()=>{
 const plan=createOpenWorldRemoteTrailPlan({outerNodes:nodes});
 assert.ok(plan.paths.every(path=>path.width>=4&&path.width<=9));
 assert.equal(plan.paths.at(-1).kind,'remote-highland-loop');
 assert.ok(plan.paths.slice(0,-1).every(path=>path.kind==='remote-scenic-trail'&&!path.closed));
});

test('remote trail planner rejects invalid nodes and geometry budgets',()=>{
 assert.throws(()=>createOpenWorldRemoteTrailPlan({outerNodes:[]}),TypeError);
 assert.throws(()=>createOpenWorldRemoteTrailPlan({outerNodes:[{x:NaN,z:0}]}),TypeError);
 assert.throws(()=>createOpenWorldRemoteTrailPlan({outerNodes:nodes,outerRadius:610}),RangeError);
 assert.throws(()=>createOpenWorldRemoteTrailPlan({outerNodes:nodes,ringSegments:63}),RangeError);
 assert.throws(()=>createOpenWorldRemoteTrailPlan({outerNodes:nodes,spokeSegments:4}),RangeError);
});
