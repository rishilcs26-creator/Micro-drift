import test from 'node:test';
import assert from 'node:assert/strict';
import {createDestinationWindowGlowPlan,sampleDestinationWindowGlow} from '../src/destinationWindowGlow.js';
const buildings=[{x:10,z:20,yaw:0,width:18,depth:16,height:20},{x:-30,z:5,yaw:Math.PI/2,width:12,depth:10,height:8}];
test('window plans are deterministic, immutable and bounded',()=>{const a=createDestinationWindowGlowPlan(buildings,{seed:19}),b=createDestinationWindowGlowPlan(buildings,{seed:19});assert.deepEqual(a,b);assert.ok(a.length<=240);assert.ok(Object.isFrozen(a));assert.ok(a.every(Object.isFrozen));});
test('window positions follow rotated building facades',()=>{const p=createDestinationWindowGlowPlan([buildings[0]],{seed:4});assert.ok(p.length>0);for(const w of p){assert.ok(Number.isFinite(w.x)&&Number.isFinite(w.z)&&Number.isFinite(w.y));assert.ok(w.y>0&&w.y<buildings[0].height);assert.ok(Math.abs((w.x-buildings[0].x)*Math.cos(0)-(w.z-buildings[0].z)*Math.sin(0))>7.9);}});
test('invalid buildings and zero cap are safely ignored',()=>{assert.equal(createDestinationWindowGlowPlan([null,{}, {x:0,z:0,yaw:0,width:2,depth:2,height:3}]).length,0);assert.equal(createDestinationWindowGlowPlan(buildings,{maxWindows:0}).length,0);});
test('facade illumination fades in with night',()=>{const day=sampleDestinationWindowGlow(0),night=sampleDestinationWindowGlow(1);assert.equal(day.opacity,0);assert.equal(day.visible,false);assert.ok(night.opacity>.9&&night.visible);assert.ok(night.emissiveIntensity>day.emissiveIntensity);});
