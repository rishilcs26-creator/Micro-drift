import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldRoadRippleState,stepOpenWorldRoadRipples} from '../src/openWorldRoadRipples.js';

test('dry roads and stationary vehicles do not create tyre ripples',()=>{
 const state=createOpenWorldRoadRippleState();
 for(let i=0;i<40;i++)stepOpenWorldRoadRipples(state,1/60,{x:0,z:0,yaw:0,speed:0,wetness:1,rainIntensity:1});
 assert.ok(state.events.every(e=>e.age>=99));
});
test('wet moving tyres leave bounded expanding ripple events',()=>{
 const state=createOpenWorldRoadRippleState();
 for(let i=0;i<36;i++)stepOpenWorldRoadRipples(state,1/60,{x:i*.14,z:0,yaw:0,speed:18,wetness:.8,rainIntensity:.6});
 const active=state.events.filter(e=>e.age<99);
 assert.ok(active.length>0);assert.ok(active.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.z)&&e.age>=0&&e.age<1.45&&e.intensity>0&&e.intensity<=1));
});
test('ripple state is deterministic for identical driving and weather inputs',()=>{
 const a=createOpenWorldRoadRippleState(),b=createOpenWorldRoadRippleState();
 for(let i=0;i<60;i++){const c={x:i*.11,z:Math.sin(i*.03),yaw:.2,speed:23,wetness:.72,rainIntensity:.4};stepOpenWorldRoadRipples(a,1/60,c);stepOpenWorldRoadRipples(b,1/60,c);}
 assert.deepEqual(a,b);
});
test('drying road conditions stop new ripples and existing waves expire',()=>{
 const state=createOpenWorldRoadRippleState();
 for(let i=0;i<30;i++)stepOpenWorldRoadRipples(state,1/60,{x:i*.2,z:0,yaw:0,speed:20,wetness:.9});
 const before=state.events.filter(e=>e.age<99).length;assert.ok(before>0);
 for(let i=0;i<120;i++)stepOpenWorldRoadRipples(state,1/60,{x:6,z:0,yaw:0,speed:0,wetness:0});
 assert.ok(state.events.every(e=>e.age>=99));
});
