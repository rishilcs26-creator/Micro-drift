import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTrafficPlan,sampleOpenWorldTraffic} from '../src/openWorldTraffic.js';
const ribbons=[[[0,0],[0,260],[120,260]],[[300,0],[300,220]]];
test('traffic plans are deterministic, immutable and capped',()=>{const a=createOpenWorldTrafficPlan(ribbons,{seed:31}),b=createOpenWorldTrafficPlan(ribbons,{seed:31});assert.deepEqual(a,b);assert.equal(a.length,2);assert.ok(Object.isFrozen(a)&&a.every(v=>Object.isFrozen(v)&&Object.isFrozen(v.path)));});
test('traffic samples stay finite and on a bounded lane offset',()=>{const plan=createOpenWorldTrafficPlan(ribbons),samples=sampleOpenWorldTraffic(plan,12);assert.equal(samples.length,2);for(const p of samples)assert.ok([p.x,p.z,p.yaw,p.height,p.wheelRotation,p.distance].every(Number.isFinite));});
test('traffic vehicle silhouettes use three deterministic bounded styles',()=>{const plan=createOpenWorldTrafficPlan(ribbons,{seed:31,maxVehicles:10});assert.ok(plan.every(v=>Number.isInteger(v.bodyStyle)&&v.bodyStyle>=0&&v.bodyStyle<=2));assert.deepEqual(plan.map(v=>v.bodyStyle),createOpenWorldTrafficPlan(ribbons,{seed:31,maxVehicles:10}).map(v=>v.bodyStyle));});
test('wheel rotation advances smoothly with distance travelled',()=>{const plan=createOpenWorldTrafficPlan(ribbons,{seed:4}),a=sampleOpenWorldTraffic(plan,3)[0],b=sampleOpenWorldTraffic(plan,3.1)[0];assert.ok(b.wheelRotation>a.wheelRotation);assert.ok(Math.abs((b.wheelRotation-a.wheelRotation)-plan[0].speed*.1/.36)<1e-8);});
test('traffic follows paths continuously and reverses at endpoints',()=>{const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,direction:1,paint:0}];const a=sampleOpenWorldTraffic(plan,29.99)[0],b=sampleOpenWorldTraffic(plan,30.01)[0];assert.ok(Math.abs(a.z-b.z)<.3);assert.ok(Math.abs(Math.abs(a.yaw-b.yaw)-Math.PI)<.01);assert.equal(b.reverse,true);});
test('turnaround lamps only brighten near route endpoints',()=>{const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,direction:1,paint:0}];assert.equal(sampleOpenWorldTraffic(plan,1)[0].turnaround,false);assert.equal(sampleOpenWorldTraffic(plan,29.5)[0].turnaround,true);});
test('short, malformed and disabled routes are ignored safely',()=>{assert.equal(createOpenWorldTrafficPlan([[[0,0],[0,20]]]).length,0);assert.equal(createOpenWorldTrafficPlan([null,[],[[0,0],[NaN,4]]]).length,0);assert.equal(createOpenWorldTrafficPlan(ribbons,{maxVehicles:0}).length,0);});
test('traffic sampling tolerates invalid elapsed time and empty plans',()=>{assert.deepEqual(sampleOpenWorldTraffic([],NaN),[]);assert.deepEqual(sampleOpenWorldTraffic(createOpenWorldTrafficPlan(ribbons),Infinity).map(p=>[Number.isFinite(p.x),Number.isFinite(p.z),Number.isFinite(p.wheelRotation)]),[[true,true,true],[true,true,true]]);});

test('ambient traffic brake lamps fade in smoothly near route endpoints',()=>{
 const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1}];
 const far=sampleOpenWorldTraffic(plan,10)[0],near=sampleOpenWorldTraffic(plan,28)[0],close=sampleOpenWorldTraffic(plan,29)[0];
 assert.equal(far.brakeIntensity,0);assert.ok(near.brakeIntensity>0&&near.brakeIntensity<1);assert.ok(close.brakeIntensity>near.brakeIntensity);assert.equal(close.brake,true);
});
test('traffic indicators activate only inside the endpoint approach zone',()=>{
 const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:1}];
 assert.equal(sampleOpenWorldTraffic(plan,10)[0].turnSignal,false);
 const near=sampleOpenWorldTraffic(plan,28.5)[0];
 assert.equal(near.turnSignal,true);assert.equal(near.signalSide,1);
});
test('traffic signal timing and direction are deterministic',()=>{
 const plan=createOpenWorldTrafficPlan(ribbons,{seed:19});
 assert.deepEqual(sampleOpenWorldTraffic(plan,25),sampleOpenWorldTraffic(plan,25));
 assert.ok(plan.every(v=>v.signalSide===-1||v.signalSide===1));
});
