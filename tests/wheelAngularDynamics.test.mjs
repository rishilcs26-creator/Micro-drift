import test from 'node:test';
import assert from 'node:assert/strict';
import {stepWheelAngularDynamics} from '../src/wheelAngularDynamics.js';
import {distributeDriveTorque} from '../src/driveTorqueDistribution.js';
import {distributeBrakeForces} from '../src/brakeDistribution.js';
import {MacroDriftEngine} from '../src/engine.js';

test('ground contact couples all four wheel angular speeds toward road speed',()=>{
 const speed=18,radius=.31,groundOmega=speed/radius;
 const wheels=stepWheelAngularDynamics([0,0,0,0],{dt:1/30,longitudinalSpeed:speed,wheelRadius:radius});
 assert.equal(wheels.length,4);
 for(const wheel of wheels){
  assert.ok(wheel.angularVelocity>0&&wheel.angularVelocity<groundOmega);
  assert.ok(wheel.slipRatio<0);
 }
 const settled=stepWheelAngularDynamics(wheels.map(w=>w.angularVelocity),{dt:.1,longitudinalSpeed:speed,wheelRadius:radius});
 assert.ok(settled.every(w=>Math.abs(w.angularVelocity-groundOmega)<Math.abs(wheels[0].angularVelocity-groundOmega)));
});

test('grip-saturated rear drive torque creates independent rear wheel spin',()=>{
 const drive=distributeDriveTorque({requestedForce:80,loads:[.25,.25,.25,.25],surfaceMu:[.12,1,.12,1],mass:1.15,throttle:1});
 assert.ok(drive.wheelForceDemand[0]>drive.wheelForces[0]);
 assert.ok(drive.wheelForceDemand[2]>=drive.wheelForces[2]);
 assert.ok(drive.wheelForceDemand.every((value,index)=>Math.abs(value)>=Math.abs(drive.wheelForces[index])-1e-9));
 const wheels=stepWheelAngularDynamics([0,0,0,0],{
  dt:1/60,longitudinalSpeed:4,driveForceDemand:drive.wheelForceDemand,driveForces:drive.wheelForces
 });
 assert.ok(wheels[0].slipRatio>wheels[1].slipRatio);
 assert.ok(wheels[2].slipRatio>wheels[3].slipRatio);
 assert.equal(wheels[1].driveTorqueResidual,0);
 assert.equal(wheels[3].driveTorqueResidual,0);
});

test('ABS-adjusted brake demand prevents false wheel-lock torque while real saturation creates slip',()=>{
 const inputs={brake:1,brakeForce:28,frontBias:.62,loads:[.25,.25,.25,.25],surfaceMu:[1,1,1,1],mass:1.15,pressureScales:[.2,.2,.2,.2]};
 const brake=distributeBrakeForces(inputs);
 assert.ok(brake.wheelForceDemand.every((value,index)=>Math.abs(value-brake.wheelForces[index])<1e-9));
 const wheels=stepWheelAngularDynamics(Array(4).fill(10/.28),{
  dt:1/60,longitudinalSpeed:10,brakeForceDemand:brake.wheelForceDemand,brakeForces:brake.wheelForces
 });
 assert.ok(wheels.every(w=>Math.abs(w.brakeTorqueResidual)<1e-9));
 const saturated=distributeBrakeForces({...inputs,brakeForce:1000,surfaceMu:[.08,.08,.08,.08],pressureScales:[1,1,1,1]});
 const locked=stepWheelAngularDynamics(Array(4).fill(10/.28),{
  dt:1/30,longitudinalSpeed:10,brakeForceDemand:saturated.wheelForceDemand,brakeForces:saturated.wheelForces
 });
 assert.ok(locked.some(w=>w.slipRatio<-.1));
});

test('airborne wheels retain independent spin and receive drive torque without ground coupling',()=>{
 const wheels=stepWheelAngularDynamics([12,0,0,0],{
  dt:.05,longitudinalSpeed:0,airborne:true,driveForceDemand:[0,20,0,0],driveForces:[0,0,0,0]
 });
 assert.equal(wheels[0].angularVelocity,12);
 assert.ok(wheels[1].angularVelocity>0);
 assert.ok(wheels[1].slipRatio>0&&wheels[1].slipRatio<=3);
});

test('reverse motion, invalid inputs and extreme torque remain finite and bounded',()=>{
 const reverse=stepWheelAngularDynamics([-20,-20,-20,-20],{dt:.02,longitudinalSpeed:-12});
 assert.ok(reverse.every(w=>w.angularVelocity<0));
 const invalid=stepWheelAngularDynamics([NaN,Infinity,-Infinity,1e30],{
  dt:NaN,longitudinalSpeed:NaN,driveForceDemand:[NaN,Infinity,-Infinity,1e20],brakeForceDemand:null
 });
 for(const wheel of invalid)for(const value of Object.values(wheel))assert.ok(Number.isFinite(value));
 assert.ok(invalid.every(w=>Math.abs(w.angularVelocity)<=2200&&Math.abs(w.slipRatio)<=3));
});

test('engine snapshot exposes four live wheel spin and kinematic slip channels',()=>{
 const engine=new MacroDriftEngine();
 for(let i=0;i<180;i++)engine.step(1/60,{throttle:1,brake:0,steer:.3,surface:'ice',tractionControl:false});
 const snapshot=engine.snapshot();
 assert.equal(snapshot.wheelSpinRpm.length,4);
 assert.equal(snapshot.wheelAngularVelocity.length,4);
 assert.equal(snapshot.wheelKinematicSlipRatio.length,4);
 assert.equal(snapshot.tireWheelStress.length,4);
 for(let i=0;i<4;i++){
  assert.ok(Number.isFinite(snapshot.wheelSpinRpm[i]));
  assert.ok(Number.isFinite(snapshot.wheelAngularVelocity[i]));
  assert.ok(Number.isFinite(snapshot.wheelKinematicSlipRatio[i]));
  assert.ok(Number.isFinite(snapshot.tireWheelStress[i].wheelSlipRatio));
 }
 assert.ok(snapshot.wheelSpinRpm[0]>0||snapshot.wheelSpinRpm[2]>0);
});
