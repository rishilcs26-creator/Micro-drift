import test from 'node:test';
import assert from 'node:assert/strict';
import {stepVehicleVerticalPhysics} from '../src/vehicle3dPhysics.js';

const ramp={x:0,z:0,yaw:0,width:8,length:6,height:1.05,minSpeed:4.2};
function car(overrides={}){return {x:0,z:2.2,yaw:0,height:0,verticalVelocity:0,grounded:true,rampCooldown:0,...overrides};}

test('ramp launch requires the car to be inside the physical ramp width',()=>{
 const state=car({x:4.1});
 const result=stepVehicleVerticalPhysics(state,1/120,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.rampContact,false);
 assert.equal(result.launched,false);
 assert.equal(state.grounded,true);
});

test('ramp launch rejects a wrong-way approach even at sufficient speed',()=>{
 const state=car({yaw:Math.PI});
 const result=stepVehicleVerticalPhysics(state,1/120,{ramps:[ramp],speed:8,yaw:Math.PI});
 assert.equal(result.rampContact,false);
 assert.equal(result.launched,false);
 assert.equal(state.grounded,true);
});

test('reverse motion cannot trigger a forward-facing ramp launch',()=>{
 const state=car();
 const result=stepVehicleVerticalPhysics(state,1/120,{ramps:[ramp],speed:-8,yaw:0});
 assert.equal(result.launched,false);
 assert.equal(state.grounded,true);
});

test('ramp cooldown prevents immediate relaunch after a landing reset',()=>{
 const state=car({z:2.2,rampCooldown:.8});
 const result=stepVehicleVerticalPhysics(state,1/120,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.launched,false);
 assert.ok(state.rampCooldown>0);
});

test('reverse world velocity cannot trigger a forward-facing ramp even when speed magnitude is high',()=>{
 const state=car({z:2.2,vx:0,vz:-8});
 const result=stepVehicleVerticalPhysics(state,1/120,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.rampContact,false);
 assert.equal(result.launched,false);
 assert.equal(state.grounded,true);
});

test('ramp launch impulse uses forward approach speed, not lateral chassis speed',()=>{
 const state=car({vx:20,vz:4.5});
 const result=stepVehicleVerticalPhysics(state,1/120,{ramps:[ramp],speed:Math.hypot(20,4.5),yaw:0});
 assert.equal(result.launched,true);
 assert.ok(state.verticalVelocity<3.2,'large lateral speed must not inflate the ramp launch');
});
