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
