import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateFourWheelLateralForces} from '../src/fourWheelLateralForces.js';
import {MacroDriftEngine} from '../src/engine.js';

const base={
 longitudinalSpeed:18,lateralSpeed:1.2,yawRate:0,steerAngle:0,
 wheelbase:1.35,trackWidth:.96,mass:1.15,corneringStiffness:6,
 wheelLoads:[.25,.25,.25,.25],wheelLateralCapacities:[2.5,2.5,2.5,2.5]
};

test('four-corner model preserves symmetry in straight, zero-yaw motion',()=>{
 const result=calculateFourWheelLateralForces(base);
 assert.equal(result.wheels.length,4);
 assert.ok(result.wheels.every(w=>Math.abs(w.localLateralForce-result.wheels[0].localLateralForce)<1e-10));
 assert.ok(result.wheels.every(w=>w.slipAngle<0));
 assert.ok(result.lateralForce<0);
 assert.ok(Math.abs(result.yawMoment)<1e-10);
});

test('front steering changes front tyre-frame velocity and force independently',()=>{
 const straight=calculateFourWheelLateralForces({...base,lateralSpeed:0});
 const steered=calculateFourWheelLateralForces({...base,lateralSpeed:0,steerAngle:.22});
 assert.ok(Math.abs(steered.wheels[1].localLateralSpeed)>Math.abs(straight.wheels[1].localLateralSpeed));
 assert.ok(Math.abs(steered.wheels[3].localLateralSpeed)>Math.abs(straight.wheels[3].localLateralSpeed));
 assert.ok(Math.abs(steered.wheels[1].localLateralForce)>0);
 assert.ok(Math.abs(steered.wheels[0].localLateralForce)<1e-12);
 assert.ok(Math.abs(steered.wheels[2].localLateralForce)<1e-12);
 assert.ok(steered.lateralForce>0);
});

test('yaw rate produces front/rear and left/right corner velocity differences',()=>{
 const result=calculateFourWheelLateralForces({...base,lateralSpeed:0,yawRate:.8});
 assert.notEqual(result.wheels[0].localLateralSpeed,result.wheels[1].localLateralSpeed);
 assert.notEqual(result.wheels[0].localLongitudinalSpeed,result.wheels[2].localLongitudinalSpeed);
 assert.notEqual(result.wheels[0].slipAngle,result.wheels[2].slipAngle);
});

test('each corner respects its own remaining combined-slip capacity',()=>{
 const capacities=[.08,2.5,.12,2.5];
 const result=calculateFourWheelLateralForces({...base,lateralSpeed:8,wheelLateralCapacities:capacities});
 for(let i=0;i<4;i++)assert.ok(Math.abs(result.wheels[i].localLateralForce)<=capacities[i]+1e-10);
 assert.ok(result.wheels[0].utilization>0);
 assert.ok(result.wheels[0].utilization<=1);
 assert.ok(Math.abs(result.wheels[0].localLateralForce)<Math.abs(result.wheels[1].localLateralForce));
});

test('load transfer changes per-wheel force response without changing corner order',()=>{
 const even=calculateFourWheelLateralForces({...base,lateralSpeed:3});
 const transferred=calculateFourWheelLateralForces({...base,lateralSpeed:3,wheelLoads:[.12,.38,.12,.38],wheelLateralCapacities:[1.2,3.8,1.2,3.8]});
 assert.equal(transferred.wheels[0].name,'rear-left');
 assert.equal(transferred.wheels[1].name,'front-left');
 assert.ok(Math.abs(transferred.wheels[1].localLateralForce)>Math.abs(transferred.wheels[0].localLateralForce));
 assert.notEqual(even.wheels[0].localLateralForce,transferred.wheels[0].localLateralForce);
});

test('airborne and zero-capacity wheels generate no contact lateral force',()=>{
 const zero=calculateFourWheelLateralForces({...base,lateralSpeed:9,wheelLateralCapacities:[0,0,0,0]});
 const airborne=calculateFourWheelLateralForces({...base,lateralSpeed:9,airborne:true});
 assert.equal(zero.lateralForce,0);
 assert.equal(airborne.lateralForce,0);
 assert.ok(airborne.wheels.every(w=>w.utilization===0));
});

test('reverse motion, malformed state and extreme steering stay finite and bounded',()=>{
 const result=calculateFourWheelLateralForces({
  ...base,longitudinalSpeed:-42,lateralSpeed:Infinity,yawRate:NaN,
  steerAngle:99,wheelLoads:[NaN,Infinity,-2,1e30],
  wheelLateralCapacities:[NaN,Infinity,-2,1e30],mass:NaN,corneringStiffness:NaN
 });
 for(const value of [result.lateralForce,result.yawMoment,...result.wheelSlipAngles,...result.wheelLateralForces,...result.wheelLateralUtilization])assert.ok(Number.isFinite(value));
 assert.ok(result.wheels.every(w=>w.utilization>=0&&w.utilization<=1));
});

test('engine snapshot exposes live four-corner lateral tyre telemetry',()=>{
 const engine=new MacroDriftEngine();
 for(let i=0;i<120;i++)engine.step(1/60,{throttle:.65,brake:0,steer:.28,surface:'asphalt'});
 const snapshot=engine.snapshot();
 for(const key of ['wheelSlipAngles','wheelLateralForces','wheelLateralUtilization','wheelTargetLateralForces','wheelLateralRelaxationResponse'])assert.equal(snapshot[key].length,4);
 for(const key of ['wheelSlipAngles','wheelLateralForces','wheelLateralUtilization','wheelTargetLateralForces','wheelLateralRelaxationResponse'])for(const value of snapshot[key])assert.ok(Number.isFinite(value));
 assert.ok(Number.isFinite(snapshot.tireRelaxationError));
 assert.ok(Number.isFinite(snapshot.lateralYawMoment));
 assert.ok(snapshot.wheelSlipAngles.some(value=>Math.abs(value)>1e-6));
});

test('equal rear longitudinal forces cancel their yaw moment',()=>{
 const result=calculateFourWheelLateralForces({...base,lateralSpeed:0,wheelLongitudinalForces:[8,0,8,0]});
 assert.ok(Math.abs(result.yawMoment)<1e-10);
 assert.ok(Math.abs(result.lateralForce)<1e-10);
 assert.ok(Math.abs(result.longitudinalForceCorrection)<1e-10);
});

test('left/right rear torque vectoring creates the corresponding chassis yaw moment',()=>{
 const left=calculateFourWheelLateralForces({...base,lateralSpeed:0,wheelLongitudinalForces:[10,0,0,0]});
 const right=calculateFourWheelLateralForces({...base,lateralSpeed:0,wheelLongitudinalForces:[0,0,10,0]});
 assert.ok(left.yawMoment<0);
 assert.ok(right.yawMoment>0);
 assert.ok(Math.abs(left.yawMoment+right.yawMoment)<1e-10);
});

test('steered front braking projects longitudinal force into lateral force and yaw moment',()=>{
 const result=calculateFourWheelLateralForces({
  ...base,longitudinalSpeed:0,lateralSpeed:0,steerAngle:.2,
  wheelLongitudinalForces:[0,-5,0,-5]
 });
 assert.ok(result.lateralForce<0);
 assert.ok(result.yawMoment>0);
 assert.ok(result.longitudinalForceCorrection>0);
 assert.ok(result.wheels[1].chassisLateralForce<0);
 assert.ok(result.wheels[3].chassisLateralForce<0);
});

test('engine exposes four per-wheel force vectors after braking and steering integration',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});
 for(let i=0;i<120;i++)engine.step(1/60,{throttle:.4,brake:i>80?.6:0,steer:.25});
 const snapshot=engine.snapshot();
 for(const key of ['wheelLongitudinalForces','wheelChassisLongitudinalForces','wheelChassisLateralForces'])assert.equal(snapshot[key].length,4);
 for(const key of ['wheelLongitudinalForces','wheelChassisLongitudinalForces','wheelChassisLateralForces'])for(const value of snapshot[key])assert.ok(Number.isFinite(value));
 assert.ok(Number.isFinite(snapshot.yawMoment));
});

test('per-corner lateral forces build transiently toward the steady-state target',()=>{
 const target=calculateFourWheelLateralForces({...base,lateralSpeed:4});
 const first=calculateFourWheelLateralForces({...base,lateralSpeed:4,previousLateralForces:[0,0,0,0],dt:1/120,relaxationLength:.35});
 assert.ok(Math.abs(first.wheelLateralForces[0])<Math.abs(target.wheelLateralForces[0]));
 assert.ok(first.relaxationError>0);
 let state=[0,0,0,0],result;
 for(let i=0;i<900;i++){
  result=calculateFourWheelLateralForces({...base,lateralSpeed:4,previousLateralForces:state,dt:1/120,relaxationLength:.35});
  state=[...result.wheelLateralForces];
 }
 target.wheelLateralForces.forEach((value,index)=>assert.ok(Math.abs(state[index]-value)<1e-8));
});

test('transient lateral force is immediately clamped when a corner loses contact grip',()=>{
 const result=calculateFourWheelLateralForces({
  ...base,lateralSpeed:5,previousLateralForces:[2,2,2,2],
  wheelLateralCapacities:[0,.5,0,.5],dt:1/120
 });
 assert.equal(result.wheelLateralForces[0],0);
 assert.equal(result.wheelLateralForces[2],0);
 assert.ok(Math.abs(result.wheelLateralForces[1])<=.5);
 assert.ok(Math.abs(result.wheelLateralForces[3])<=.5);
});
