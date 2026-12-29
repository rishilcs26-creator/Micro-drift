import test from 'node:test';
import assert from 'node:assert/strict';
import {getMobileHeatHazeProfile,getMobileHeatHazeIntensity,createMobileHeatHazeShaderSources} from '../src/mobileHeatHaze.js';

test('mobile heat haze intensity follows speed, throttle and boost but disables in studio',()=>{
 assert.equal(getMobileHeatHazeIntensity({active:false,speed:50,throttle:1}),0);
 assert.equal(getMobileHeatHazeIntensity({active:true,speed:50,throttle:1,studio:true}),0);
 assert.ok(getMobileHeatHazeIntensity({active:true,speed:45,throttle:.8,boost:true})>getMobileHeatHazeIntensity({active:true,speed:10,throttle:.1}));
});
test('mobile heat haze quality tiers reduce geometry footprint and opacity',()=>{
 const a=getMobileHeatHazeProfile(0),b=getMobileHeatHazeProfile(1),c=getMobileHeatHazeProfile(2);
 assert.ok(a.width>b.width&&b.width>c.width);
 assert.ok(a.opacity>b.opacity&&b.opacity>c.opacity);
});
test('mobile heat haze shader is a lightweight procedural overlay, not a screen render pass',()=>{
 const shader=createMobileHeatHazeShaderSources();
 assert.match(shader.fragment,/uTime/);
 assert.match(shader.fragment,/radial/);
 assert.doesNotMatch(shader.fragment,/texture2D|sampler2D/);
});
