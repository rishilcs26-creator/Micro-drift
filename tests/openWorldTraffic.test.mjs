import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTrafficPlan,sampleOpenWorldTraffic} from '../src/openWorldTraffic.js';
const ribbons=[[[0,0],[0,260],[120,260]],[[300,0],[300,220]]];
test('traffic plans are deterministic, immutable and capped',()=>{const a=createOpenWorldTrafficPlan(ribbons,{seed:31}),b=createOpenWorldTrafficPlan(ribbons,{seed:31});assert.deepEqual(a,b);assert.equal(a.length,8);assert.ok(Object.isFrozen(a)&&a.every(v=>Object.isFrozen(v)&&Object.isFrozen(v.path)));});
test('traffic samples stay finite and on a bounded lane offset',()=>{const plan=createOpenWorldTrafficPlan(ribbons),samples=sampleOpenWorldTraffic(plan,12);assert.equal(samples.length,8);for(const p of samples)assert.ok([p.x,p.z,p.yaw,p.height,p.wheelRotation,p.distance].every(Number.isFinite));});
test('traffic vehicle silhouettes use three deterministic bounded styles',()=>{const plan=createOpenWorldTrafficPlan(ribbons,{seed:31,maxVehicles:10});assert.ok(plan.every(v=>Number.isInteger(v.bodyStyle)&&v.bodyStyle>=0&&v.bodyStyle<=2));assert.deepEqual(plan.map(v=>v.bodyStyle),createOpenWorldTrafficPlan(ribbons,{seed:31,maxVehicles:10}).map(v=>v.bodyStyle));});
test('wheel rotation advances smoothly with distance travelled',()=>{const plan=createOpenWorldTrafficPlan(ribbons,{seed:4}),a=sampleOpenWorldTraffic(plan,3)[0],b=sampleOpenWorldTraffic(plan,3.1)[0];assert.ok(b.wheelRotation>a.wheelRotation);assert.ok(Math.abs((b.wheelRotation-a.wheelRotation)-plan[0].speed*.1/.36)<1e-8);});
test('traffic follows paths continuously and reverses at endpoints',()=>{const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,direction:1,paint:0}];const a=sampleOpenWorldTraffic(plan,29.99)[0],b=sampleOpenWorldTraffic(plan,30.01)[0];assert.ok(Math.abs(a.z-b.z)<.3);assert.ok(Math.abs(Math.abs(a.yaw-b.yaw)-Math.PI)<.01);assert.equal(b.reverse,true);});
test('turnaround lamps only brighten near route endpoints',()=>{const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,direction:1,paint:0}];assert.equal(sampleOpenWorldTraffic(plan,1)[0].turnaround,false);assert.equal(sampleOpenWorldTraffic(plan,29.5)[0].turnaround,true);});
test('short, malformed and disabled routes are ignored safely',()=>{assert.equal(createOpenWorldTrafficPlan([[[0,0],[0,20]]]).length,0);assert.equal(createOpenWorldTrafficPlan([null,[],[[0,0],[NaN,4]]]).length,0);assert.equal(createOpenWorldTrafficPlan(ribbons,{maxVehicles:0}).length,0);});
test('traffic sampling tolerates invalid elapsed time and empty plans',()=>{assert.deepEqual(sampleOpenWorldTraffic([],NaN),[]);assert.deepEqual(sampleOpenWorldTraffic(createOpenWorldTrafficPlan(ribbons),Infinity).map(p=>[Number.isFinite(p.x),Number.isFinite(p.z),Number.isFinite(p.wheelRotation)]),Array.from({length:8},()=>[true,true,true]));});

test('ambient traffic brake lamps fade in smoothly near route endpoints',()=>{
 const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1}];
 const far=sampleOpenWorldTraffic(plan,10)[0],near=sampleOpenWorldTraffic(plan,28)[0],close=sampleOpenWorldTraffic(plan,29)[0];
 assert.equal(far.brakeIntensity,0);assert.ok(near.brakeIntensity>0&&near.brakeIntensity<1);assert.ok(close.brakeIntensity>near.brakeIntensity);assert.equal(close.brake,true);
});
test('traffic indicators activate only inside the endpoint approach zone',()=>{
 const plan=[{path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:1}];
 assert.equal(sampleOpenWorldTraffic(plan,10)[0].turnSignal,false);
 const near=sampleOpenWorldTraffic(plan,28.4)[0];
 assert.equal(near.turnSignal,true);assert.equal(near.signalSide,1);
});
test('traffic signal timing and direction are deterministic',()=>{
 const plan=createOpenWorldTrafficPlan(ribbons,{seed:19});
 assert.deepEqual(sampleOpenWorldTraffic(plan,25),sampleOpenWorldTraffic(plan,25));
 assert.ok(plan.every(v=>v.signalSide===-1||v.signalSide===1));
});

test('traffic fills the mobile vehicle budget across available routes with even cyclic spacing',()=>{
 const plan=createOpenWorldTrafficPlan(ribbons,{maxVehicles:8,seed:73});
 assert.equal(plan.length,8);
 for(let route=0;route<2;route++){
  const vehicles=plan.filter(vehicle=>vehicle.routeIndex===route).sort((a,b)=>a.routeSlot-b.routeSlot);
  assert.equal(vehicles.length,4);
  assert.ok(vehicles.every(vehicle=>vehicle.routeCount===4&&vehicle.spacing===vehicle.length*2/4));
  for(let i=1;i<vehicles.length;i++)assert.ok(Math.abs((vehicles[i].phase-vehicles[i-1].phase)-vehicles[i].spacing)<vehicles[i].spacing*.08);
 }
});
test('traffic route distribution remains deterministic and respects low caps',()=>{
 const a=createOpenWorldTrafficPlan(ribbons,{maxVehicles:5,seed:91}),b=createOpenWorldTrafficPlan(ribbons,{maxVehicles:5,seed:91});
 assert.deepEqual(a,b);assert.equal(a.length,5);
 assert.deepEqual(a.map(v=>v.routeIndex),[0,1,0,1,0]);
 assert.equal(createOpenWorldTrafficPlan(ribbons,{maxVehicles:1}).length,1);
});


test('traffic ahead adds a progressive courtesy brake cue for a closing player in the same lane',()=>{
 const vehicle={path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1};
 const sample=sampleOpenWorldTraffic([vehicle],10)[0];
 const player={x:sample.x,z:sample.z-20,yaw:0,speed:24};
 const response=sampleOpenWorldTraffic([vehicle],10,player)[0];
 assert.ok(response.courtesyBrake>0&&response.courtesyBrake<.72);
 assert.equal(response.brake,true);
 assert.ok(response.playerGap>0);
});

test('traffic courtesy braking ignores vehicles behind, beside, receding from or outside the lane',()=>{
 const vehicle={path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1};
 const sample=sampleOpenWorldTraffic([vehicle],10)[0];
 const cases=[
  {x:sample.x,z:sample.z+20,yaw:0,speed:24},
  {x:sample.x+9,z:sample.z-20,yaw:0,speed:24},
  {x:sample.x,z:sample.z-20,yaw:Math.PI,speed:24},
  {x:sample.x,z:sample.z-20,yaw:0,speed:5}
 ];
 for(const player of cases)assert.equal(sampleOpenWorldTraffic([vehicle],10,player)[0].courtesyBrake,0);
});

test('traffic courtesy braking stays finite with malformed player telemetry',()=>{
 const vehicle={path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1};
 const response=sampleOpenWorldTraffic([vehicle],10,{x:NaN,z:Infinity,yaw:NaN,speed:Infinity})[0];
 assert.equal(response.courtesyBrake,0);
 assert.ok(Number.isFinite(response.brakeIntensity));
});


test('traffic brake lamps brighten progressively with endpoint braking',()=>{
 const vehicle={path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1};
 const far=sampleOpenWorldTraffic([vehicle],10)[0];
 const near=sampleOpenWorldTraffic([vehicle],28)[0];
 const close=sampleOpenWorldTraffic([vehicle],29)[0];
 assert.ok(far.brakeLightIntensity>=.45&&far.brakeLightIntensity<.46);
 assert.ok(near.brakeLightIntensity>far.brakeLightIntensity);
 assert.ok(close.brakeLightIntensity>near.brakeLightIntensity);
 assert.ok(close.brakeLightIntensity<=2);
});

test('traffic brake lamp intensity follows player closing cues within its visual bound',()=>{
 const vehicle={path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1};
 const sample=sampleOpenWorldTraffic([vehicle],10)[0];
 const response=sampleOpenWorldTraffic([vehicle],10,{x:sample.x,z:sample.z-20,yaw:0,speed:24})[0];
 assert.ok(response.brakeLightIntensity>sample.brakeLightIntensity);
 assert.ok(response.brakeLightIntensity<=2);
});

test('ambient traffic applies lower speed limits to tighter road bends',()=>{
 const straight=[[[0,0],[0,180],[0,360]]];
 const tight=[[[0,0],[0,180],[55,180],[55,360]]];
 const straightPlan=createOpenWorldTrafficPlan(straight,{maxVehicles:4,seed:12});
 const tightPlan=createOpenWorldTrafficPlan(tight,{maxVehicles:4,seed:12});
 assert.ok(tightPlan[0].speedLimit<straightPlan[0].speedLimit);
 assert.ok(tightPlan.every(vehicle=>vehicle.speed<=vehicle.speedLimit&&vehicle.speed>=vehicle.speedLimit*.72));
});
test('traffic curvature speed data stays finite and reaches live samples',()=>{
 const plan=createOpenWorldTrafficPlan([[[0,0],[0,180],[55,180],[55,360]]],{maxVehicles:4});
 const samples=sampleOpenWorldTraffic(plan,5);
 assert.ok(plan.every(vehicle=>Number.isFinite(vehicle.cornerDemand)&&Number.isFinite(vehicle.speedLimit)));
 assert.ok(samples.every(vehicle=>Number.isFinite(vehicle.speed)&&Number.isFinite(vehicle.speedLimit)&&vehicle.speed<=vehicle.speedLimit));
});

test('emergency traffic braking flashes both hazard lamps in sync',()=>{
 const vehicle={path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:-1};
 const braking=sampleOpenWorldTraffic([vehicle],30.01)[0];
 const offPhase=sampleOpenWorldTraffic([vehicle],30.3)[0];
 assert.ok(braking.brakeIntensity>.72);
 assert.equal(braking.hazardLights,true);
 assert.equal(offPhase.hazardLights,false);
});
test('ordinary traffic braking does not override a single turn indicator with hazards',()=>{
 const vehicle={path:Object.freeze([{x:0,z:0,length:300,start:0,yaw:0}]),length:300,speed:10,phase:0,laneOffset:2,signalSide:1};
 const sample=sampleOpenWorldTraffic([vehicle],10)[0];
 assert.equal(sample.hazardLights,false);
 assert.equal(sample.turnSignal,false);
});
