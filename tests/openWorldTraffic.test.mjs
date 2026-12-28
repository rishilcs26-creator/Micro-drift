import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTrafficPlan,sampleOpenWorldTraffic} from '../src/openWorldTraffic.js';
const ribbons=[[[0,0],[0,260],[120,260]],[[300,0],[300,220]]];
test('traffic plans are deterministic, immutable and capped',()=>{const a=createOpenWorldTrafficPlan(ribbons,{seed:31}),b=createOpenWorldTrafficPlan(ribbons,{seed:31});assert.deepEqual(a,b);assert.equal(a.length,2);assert.ok(Object.isFrozen(a)&&a.every(v=>Object.isFrozen(v)&&Object.isFrozen(v.path)));});
test('traffic samples stay finite and on a bounded lane offset',()=>{const plan=createOpenWorldTrafficPlan(ribbons),samples=sampleOpenWorldTraffic(plan,12);assert.equal(samples.length,2);for(const p of samples)assert.ok([p.x,p.z,p.yaw,p.height].every(Number.isFinite));});
test('traffic follows paths continuously and reverses at endpoints',()=>{const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,direction:1,paint:0}];const a=sampleOpenWorldTraffic(plan,29.99)[0],b=sampleOpenWorldTraffic(plan,30.01)[0];assert.ok(Math.abs(a.z-b.z)<.3);assert.ok(Math.abs(Math.abs(a.yaw-b.yaw)-Math.PI)<.01);});
test('short, malformed and disabled routes are ignored safely',()=>{assert.equal(createOpenWorldTrafficPlan([[[0,0],[0,20]]]).length,0);assert.equal(createOpenWorldTrafficPlan([null,[],[[0,0],[NaN,4]]]).length,0);assert.equal(createOpenWorldTrafficPlan(ribbons,{maxVehicles:0}).length,0);});
test('traffic sampling tolerates invalid elapsed time and empty plans',()=>{assert.deepEqual(sampleOpenWorldTraffic([],NaN),[]);assert.deepEqual(sampleOpenWorldTraffic(createOpenWorldTrafficPlan(ribbons),Infinity).map(p=>[Number.isFinite(p.x),Number.isFinite(p.z)]),[[true,true],[true,true]]);});
