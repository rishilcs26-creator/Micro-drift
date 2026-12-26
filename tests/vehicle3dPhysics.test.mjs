import test from 'node:test';
import assert from 'node:assert/strict';
import {stepVehicleVerticalPhysics} from '../src/vehicle3dPhysics.js';
import {MacroDriftEngine} from '../src/engine.js';
const ramp={id:'test-ramp',x:0,z:0,yaw:0,width:5,length:8,height:1.2,minSpeed:3};
test('vehicle physically climbs a ramp and launches with ballistic vertical velocity',()=>{
 const s={x:0,z:3.2,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:7,yaw:0});
 assert.equal(result.launched,true);assert.equal(s.grounded,false);assert.ok(s.verticalVelocity>3);assert.ok(s.height>0);
});
test('airborne vehicle falls under gravity and lands on the ground with impact velocity',()=>{
 const s={x:20,z:20,height:2,verticalVelocity:0,grounded:false,rampCooldown:0};
 let result;for(let i=0;i<90;i++)result=stepVehicleVerticalPhysics(s,1/60,{speed:8,yaw:0});
 assert.equal(s.grounded,true);assert.equal(s.height,0);assert.equal(result.landed,true);assert.ok(result.landingImpact>0);
});
test('ramp collision requires lateral overlap, approach alignment and minimum speed',()=>{
 const cases=[{x:4,z:3.2,speed:8,yaw:0},{x:0,z:3.2,speed:2,yaw:0},{x:0,z:3.2,speed:8,yaw:Math.PI}];
 for(const c of cases){const s={...c,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};assert.equal(stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:c.speed,yaw:c.yaw}).launched,false);}
});
test('engine owns real vertical position, landing and ramp collision state',()=>{
 const e=new MacroDriftEngine();e.reset({x:0,z:3.2,yaw:0});
 let s=e.step(1/60,{throttle:.8,ramps:[ramp]});assert.equal(s.grounded,false);assert.ok(s.height>0);
 for(let i=0;i<100;i++)s=e.step(1/60,{throttle:.4,ramps:[ramp]});
 assert.ok(s.height>=0);assert.ok(s.grounded);assert.ok(s.rampLaunches>=1);
});
