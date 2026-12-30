import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldTireSprayState,stepOpenWorldTireSpray,sampleOpenWorldTireSprayIntensity} from '../src/openWorldTireSpray.js';

test('tire spray is disabled on dry roads and at low speed',()=>{
 const state=createOpenWorldTireSprayState({seed:7});
 for(let i=0;i<30;i++)stepOpenWorldTireSpray(state,1/60,{speed:24,wetness:0,rainIntensity:0});
 assert.ok(state.particles.every(p=>p.life===0));
 for(let i=0;i<30;i++)stepOpenWorldTireSpray(state,1/60,{speed:4,wetness:.9,rainIntensity:1});
 assert.ok(state.particles.every(p=>p.life===0));
});
test('wet high-speed driving emits bounded spray from all four wheel positions',()=>{
 const state=createOpenWorldTireSprayState({seed:11});
 for(let i=0;i<30;i++)stepOpenWorldTireSpray(state,1/60,{x:10,z:-4,yaw:.4,speed:32,wetness:.8,rainIntensity:.7});
 const active=state.particles.filter(p=>p.life>0);
 assert.ok(active.length>=4);assert.ok(active.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)&&p.maxLife<=.8));
 assert.ok(active.some(p=>p.x<10)&&active.some(p=>p.x>10));
});
test('fixed conditions and seed produce repeatable spray simulation',()=>{
 const a=createOpenWorldTireSprayState({seed:42}),b=createOpenWorldTireSprayState({seed:42});
 const conditions={x:2,z:3,yaw:0,speed:28,wetness:.65,rainIntensity:.5};
 for(let i=0;i<24;i++){stepOpenWorldTireSpray(a,1/60,conditions);stepOpenWorldTireSpray(b,1/60,conditions);}
 assert.deepEqual(a.particles,b.particles);assert.equal(a.cursor,b.cursor);
});
test('spray intensity responds to water and speed and remains bounded',()=>{
 assert.equal(sampleOpenWorldTireSprayIntensity({wetness:0,rainIntensity:0,speed:50}),0);
 assert.equal(sampleOpenWorldTireSprayIntensity({wetness:1,rainIntensity:1,speed:0}),0);
 assert.ok(sampleOpenWorldTireSprayIntensity({wetness:.8,rainIntensity:.6,speed:32})>.5);
 assert.equal(sampleOpenWorldTireSprayIntensity({wetness:Infinity,rainIntensity:NaN,speed:Infinity}),0);
});

test('active spray indices stay bounded and expired slots are retired sparsely',()=>{
 const state=createOpenWorldTireSprayState({capacity:8,seed:19});
 for(let i=0;i<2;i++)stepOpenWorldTireSpray(state,.05,{x:0,z:0,yaw:0,speed:42,wetness:1,rainIntensity:1});
 for(let i=0;i<20;i++)stepOpenWorldTireSpray(state,.05,{x:0,z:0,yaw:0,speed:0,wetness:0,rainIntensity:0});
 assert.ok(state.activePool.activeCount<=state.capacity);
 assert.ok(state.retiredIndices.length>0);
 assert.ok(state.retiredIndices.every(index=>index>=0&&index<state.capacity));
 const active=new Set();
 for(let i=0;i<state.activePool.activeCount;i++)active.add(state.activePool.indexAt(i));
 assert.equal(active.size,state.activePool.activeCount);
 for(const index of active)assert.ok(state.particles[index].life>0);
});

test('spray ring overwrite does not duplicate active indices',()=>{
 const state=createOpenWorldTireSprayState({capacity:8,seed:23});
 for(let i=0;i<60;i++)stepOpenWorldTireSpray(state,.05,{x:0,z:0,yaw:0,speed:50,wetness:1,rainIntensity:1});
 assert.ok(state.activePool.activeCount<=8);
 const slots=Array.from({length:state.activePool.activeCount},(_,i)=>state.activePool.indexAt(i));
 assert.equal(new Set(slots).size,slots.length);
});

test('wheel-position input anchors spray emissions to measured tyre contact locations',()=>{
 const state=createOpenWorldTireSprayState({capacity:8,seed:31});
 const wheelPositions=[
  {x:-1,y:.04,z:2,side:-1,axle:-1},
  {x:-1,y:.04,z:4,side:-1,axle:1},
  {x:1,y:.04,z:2,side:1,axle:-1},
  {x:1,y:.04,z:4,side:1,axle:1}
 ];
 stepOpenWorldTireSpray(state,.05,{speed:40,wetness:1,rainIntensity:1,wheelPositions});
 stepOpenWorldTireSpray(state,.05,{speed:40,wetness:1,rainIntensity:1,wheelPositions});
 for(let i=0;i<4;i++){
  const particle=state.particles[i],wheel=wheelPositions[i];
  assert.ok(Math.hypot(particle.x-wheel.x,particle.z-wheel.z)<.2);
  assert.ok(Math.abs(particle.y-wheel.y)<.1);
 }
});
