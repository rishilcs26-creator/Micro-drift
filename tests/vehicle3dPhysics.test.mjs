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
 let landed=false,impact=0;for(let i=0;i<90;i++){const result=stepVehicleVerticalPhysics(s,1/60,{speed:8,yaw:0});landed=landed||result.landed;impact=Math.max(impact,result.landingImpact);}
 assert.equal(s.grounded,true);assert.equal(s.height,0);assert.equal(landed,true);assert.ok(impact>0);
});
test('ramp collision requires lateral overlap, approach alignment and minimum speed',()=>{
 const cases=[{x:4,z:3.2,speed:8,yaw:0},{x:0,z:3.2,speed:2,yaw:0},{x:0,z:3.2,speed:8,yaw:Math.PI}];
 for(const c of cases){const s={...c,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};assert.equal(stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:c.speed,yaw:c.yaw}).launched,false);}
});
test('engine owns real vertical position, landing and ramp collision state',()=>{
 const e=new MacroDriftEngine();e.reset({x:0,z:3.2,yaw:0});e.vz=7;e.speed=7;
 let s=e.step(1/60,{throttle:.8,ramps:[ramp]});assert.equal(s.grounded,false);assert.ok(s.height>0);
 for(let i=0;i<100;i++)s=e.step(1/60,{throttle:.4,ramps:[ramp]});
 assert.ok(s.height>=0);assert.ok(s.grounded);assert.ok(s.rampLaunches>=1);
});


test('invalid ramp dimensions and thresholds are ignored safely',()=>{
 const invalid=[
  {...ramp,width:0},
  {...ramp,length:-8},
  {...ramp,height:0},
  {...ramp,minSpeed:-2},
  {...ramp,minSpeed:Number.NaN}
 ];
 for(const badRamp of invalid){
  const s={x:0,z:3.2,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
  const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[badRamp],speed:8,yaw:0});
  assert.equal(result.launched,false);
  assert.equal(result.rampContact,false);
 }
});

test('invalid gravity cannot accelerate an airborne car upward',()=>{
 const s={x:20,z:20,height:2,verticalVelocity:0,grounded:false,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{gravity:-100});
 assert.ok(result.verticalVelocity<0);
 assert.ok(result.height<2);
});


test('reverse world velocity cannot launch a forward-facing stunt ramp',()=>{
 const s={x:0,z:3.2,vx:0,vz:-8,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.rampContact,false);
 assert.equal(result.launched,false);
});

test('lateral world velocity cannot substitute for forward ramp approach speed',()=>{
 const s={x:0,z:3.2,vx:8,vz:0,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.rampContact,false);
 assert.equal(result.launched,false);
});


test('non-finite vehicle pose cannot create a stunt ramp contact',()=>{
 for(const pose of [{x:Number.NaN,z:3.2},{x:0,z:Number.POSITIVE_INFINITY}]){
  const s={...pose,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
  const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:8,yaw:0});
  assert.equal(result.rampContact,false);
  assert.equal(result.launched,false);
 }
});


test('non-finite vehicle heading cannot launch a stunt ramp',()=>{
 const s={x:0,z:3.2,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:8,yaw:Number.NaN});
 assert.equal(result.rampContact,false);
 assert.equal(result.launched,false);
});


test('non-finite airborne height and velocity recover to finite physics state',()=>{
 const s={x:20,z:20,height:Number.POSITIVE_INFINITY,verticalVelocity:Number.NaN,grounded:false,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{gravity:9.81});
 assert.ok(Number.isFinite(result.height));
 assert.ok(Number.isFinite(result.verticalVelocity));
 assert.ok(result.height>=0);
});


test('missing or malformed ramp collections safely behave as no ramps',()=>{
 for(const ramps of [null,undefined,{},'not-a-ramp-list']){
  const s={x:0,z:3.2,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
  assert.doesNotThrow(()=>stepVehicleVerticalPhysics(s,1/60,{ramps,speed:8,yaw:0}));
  const result=stepVehicleVerticalPhysics(s,1/60,{ramps,speed:8,yaw:0});
  assert.equal(result.rampContact,false);
  assert.equal(result.launched,false);
 }
});


test('non-finite ramp cooldown recovers and does not permanently disable a valid launch',()=>{
 const s={x:0,z:3.2,height:0,verticalVelocity:0,grounded:true,rampCooldown:Number.POSITIVE_INFINITY};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.launched,true);
 assert.ok(Number.isFinite(s.rampCooldown));
});


test('ramp cooldown remains finite and non-negative across invalid and oversized time steps',()=>{
 const s={x:20,z:20,height:1,verticalVelocity:0,grounded:false,rampCooldown:.02};
 for(const dt of [Number.NaN,-1,.1,.05,0]){
  stepVehicleVerticalPhysics(s,dt,{gravity:9.81});
  assert.ok(Number.isFinite(s.rampCooldown));
  assert.ok(s.rampCooldown>=0);
 }
});


test('rotated ramps use world-space forward velocity rather than speed magnitude',()=>{
 const rotated={...ramp,x:0,z:0,yaw:Math.PI/2};
 const forward={x:3.2,z:0,vx:8,vz:0,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const launched=stepVehicleVerticalPhysics(forward,1/60,{ramps:[rotated],speed:8,yaw:Math.PI/2});
 assert.equal(launched.launched,true);
 const reverse={x:3.2,z:0,vx:-8,vz:0,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const rejected=stepVehicleVerticalPhysics(reverse,1/60,{ramps:[rotated],speed:8,yaw:Math.PI/2});
 assert.equal(rejected.rampContact,false);
 assert.equal(rejected.launched,false);
});

test('ramp launch waits until the vehicle reaches the final launch zone',()=>{
 const approach=(progress)=>({x:0,z:progress*ramp.length-ramp.length*.5,vx:0,vz:8,height:0,verticalVelocity:0,grounded:true,rampCooldown:0});
 const before=stepVehicleVerticalPhysics(approach(.74),1/60,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(before.rampContact,true);
 assert.equal(before.launched,false);
 const launch=stepVehicleVerticalPhysics(approach(.77),1/60,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(launch.rampContact,true);
 assert.equal(launch.launched,true);
});


test('stale scalar speed cannot launch a ramp when world velocity is zero',()=>{
 const stopped={x:0,z:3.2,vx:0,vz:0,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(stopped,1/60,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.rampContact,false);
 assert.equal(result.launched,false);
});

test('legacy ramp states without world velocity retain scalar-speed compatibility',()=>{
 const legacy={x:0,z:3.2,height:0,verticalVelocity:0,grounded:true,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(legacy,1/60,{ramps:[ramp],speed:8,yaw:0});
 assert.equal(result.launched,true);
});


test('descending airborne vehicle lands on the physical ramp surface',()=>{
 const surface=ramp.height*.5;
 const s={x:0,z:0,height:surface+.02,verticalVelocity:-5,grounded:false,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],gravity:9.81});
 assert.equal(result.rampContact,true);
 assert.equal(result.landed,true);
 assert.equal(result.grounded,true);
 assert.equal(s.height,surface);
 assert.equal(s.verticalVelocity,0);
 assert.ok(result.landingImpact>=5);
});

test('ascending airborne vehicle does not snap onto a ramp surface',()=>{
 const surface=ramp.height*.5;
 const s={x:0,z:0,height:surface+.02,verticalVelocity:4,grounded:false,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],gravity:9.81});
 assert.equal(result.rampContact,false);
 assert.equal(result.landed,false);
 assert.equal(result.grounded,false);
 assert.ok(s.height>surface);
 assert.ok(s.verticalVelocity>0);
});


test('descending airborne car lands on a ramp without forward launch speed or aligned heading',()=>{
 const surface=ramp.height*.5;
 for(const motion of [{vx:0,vz:0,yaw:0},{vx:-4,vz:0,yaw:Math.PI},{vx:0,vz:0,yaw:Math.PI/2}]){
  const s={x:0,z:0,height:surface+.02,verticalVelocity:-5,grounded:false,rampCooldown:0,...motion};
  const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],speed:0,yaw:motion.yaw});
  assert.equal(result.rampContact,true);assert.equal(result.landed,true);assert.equal(s.grounded,true);
  assert.equal(s.height,surface);assert.equal(s.verticalVelocity,0);assert.ok(result.landingImpact>=5);
 }
});
test('descending airborne vehicle does not land on a ramp outside its footprint',()=>{
 const surface=ramp.height*.5,s={x:4,z:0,height:surface+.02,verticalVelocity:-5,grounded:false,rampCooldown:0};
 const result=stepVehicleVerticalPhysics(s,1/60,{ramps:[ramp],gravity:9.81});
 assert.equal(result.rampContact,false);assert.equal(result.landed,false);assert.equal(s.grounded,false);
});
