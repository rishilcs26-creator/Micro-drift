import test from 'node:test';
import assert from 'node:assert/strict';
import {stepYawDynamics} from '../src/yawDynamics.js';
import {calculateFourWheelLateralForces} from '../src/fourWheelLateralForces.js';
import {MacroDriftEngine} from '../src/engine.js';

test("tyre yaw moment accelerates yaw in the engine's signed convention",()=>{
 const left=stepYawDynamics(0,-2,1/120,{yawInertia:.25,damping:0});
 const right=stepYawDynamics(0,2,1/120,{yawInertia:.25,damping:0});
 assert.ok(left.yawRate<0&&left.yawDelta<0);
 assert.ok(right.yawRate>0&&right.yawDelta>0);
 assert.ok(Math.abs(left.yawRate+right.yawRate)<1e-12);
});

test('zero yaw moment applies exponential yaw-rate damping',()=>{
 const result=stepYawDynamics(2,0,.1,{yawInertia:.25,damping:1});
 assert.ok(result.yawRate>0&&result.yawRate<2);
 assert.ok(result.yawDelta>0&&result.yawDelta<.2);
 assert.ok(Math.abs(result.yawRate-2*Math.exp(-.1))<1e-12);
});

test('constant torque integration matches the closed-form damped solution',()=>{
 const rate=1.4,moment=-.7,dt=.04,inertia=.35,damping=.8;
 const result=stepYawDynamics(rate,moment,dt,{yawInertia:inertia,damping});
 const a=moment/inertia,decay=Math.exp(-damping*dt),oneMinus=1-decay;
 const expectedRate=rate*decay+(a/damping)*oneMinus;
 const expectedDelta=rate*oneMinus/damping+a*(dt/damping-oneMinus/(damping*damping));
 assert.ok(Math.abs(result.yawRate-expectedRate)<1e-12);
 assert.ok(Math.abs(result.yawDelta-expectedDelta)<1e-12);
});

test('yaw rate is bounded and malformed values remain finite',()=>{
 const extreme=stepYawDynamics(1e20,1e20,.1,{yawInertia:NaN,damping:Infinity,maxYawRate:2});
 const invalid=stepYawDynamics(NaN,Infinity,NaN,{yawInertia:NaN,damping:NaN,maxYawRate:NaN});
 for(const result of [extreme,invalid])for(const value of Object.values(result))assert.ok(Number.isFinite(value));
 assert.ok(Math.abs(extreme.yawRate)<=2);
 assert.ok(Math.abs(extreme.yawDelta)<=.2);
 assert.equal(invalid.yawRate,0);
 assert.equal(invalid.yawDelta,0);
});

test('front steering tyre forces create yaw moment with the engine steering sign',()=>{
 const result=calculateFourWheelLateralForces({
  longitudinalSpeed:18,lateralSpeed:0,yawRate:0,steerAngle:.2,
  wheelbase:1.35,trackWidth:.96,mass:1.15,corneringStiffness:6,
  wheelLoads:[.25,.25,.25,.25],wheelLateralCapacities:[3,3,3,3]
 });
 assert.ok(result.yawMoment<0);
 assert.ok(result.wheels[1].localLateralForce>0);
 assert.ok(result.wheels[3].localLateralForce>0);
});

test('rear tyre forces oppose an established yaw rate',()=>{
 const result=calculateFourWheelLateralForces({
  longitudinalSpeed:12,lateralSpeed:0,yawRate:-.8,steerAngle:0,
  wheelbase:1.35,trackWidth:.96,mass:1.15,corneringStiffness:6,
  wheelLoads:[.25,.25,.25,.25],wheelLateralCapacities:[3,3,3,3]
 });
 assert.ok(result.yawMoment>0);
});

test('engine preserves direct steering yaw response and releases yaw when steering is centered',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});engine.vz=18;engine.speed=18;
 let snapshot=engine.step(1/60,{throttle:0,brake:0,steer:.25});
 assert.ok(snapshot.yawRate<0&&snapshot.yaw<0);
 for(let i=0;i<120;i++)snapshot=engine.step(1/60,{throttle:0,brake:0,steer:0});
 assert.ok(Math.abs(snapshot.yawRate)<.015,'centering steering must remove the imposed yaw rate');
 assert.equal(snapshot.countersteerYawAssistMoment,0);
 assert.ok(Number.isFinite(snapshot.lateralYawMoment));
});

test('reverse steering retains the opposite direct yaw response',()=>{
 const forward=new MacroDriftEngine(),reverse=new MacroDriftEngine();
 forward.reset({x:0,z:0,yaw:0});reverse.reset({x:0,z:0,yaw:0});
 forward.vz=10;forward.speed=10;reverse.vz=-10;reverse.speed=10;
 let a,b;
 for(let i=0;i<12;i++){a=forward.step(1/60,{throttle:0,steer:.35});b=reverse.step(1/60,{throttle:0,steer:.35,reverse:true});}
 assert.ok(a.yaw<0);
 assert.ok(b.yaw>0);
 assert.ok(Number.isFinite(a.yawAcceleration)&&Number.isFinite(b.yawAcceleration));
});

test('airborne steering response is reduced without a tyre-contact yaw integrator',()=>{
 const ground=new MacroDriftEngine(),air=new MacroDriftEngine();
 for(const engine of [ground,air]){engine.vz=12;engine.speed=12;}
 air.airborne=true;air.grounded=false;air.grounded=false;
 for(let i=0;i<60;i++){ground.step(1/60,{throttle:0,steer:.3});air.step(1/60,{throttle:0,steer:.3});}
 assert.ok(Math.abs(air.yaw)<Math.abs(ground.yaw));
 assert.ok(Number.isFinite(air.yawRate));
});
