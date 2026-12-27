import test from 'node:test';
import assert from 'node:assert/strict';
import {
 engineTorqueAtRpm,calculateClutchTransfer,calculateGearboxOutput,
 distributeDifferentialTorque,chooseAutomaticGear,DEFAULT_GEAR_RATIOS
} from '../src/fullScalePowertrain.js';

const spec={powerKw:245,torqueNm:380};
const near=(a,b,tolerance=1e-9)=>assert.ok(Math.abs(a-b)<=tolerance,`expected ${a} ≈ ${b}`);

test('engine torque is finite, throttle-scaled and bounded by rated power',()=>{
 for(const rpm of [0,850,1500,3000,4500,6500,7200,9000]){
  const torque=engineTorqueAtRpm(spec,rpm,1);
  assert.ok(Number.isFinite(torque)&&torque>=0&&torque<=spec.torqueNm);
  const omega=Math.max(850,rpm)*Math.PI/30;
  assert.ok(torque*omega<=spec.powerKw*1000+1e-6);
 }
 near(engineTorqueAtRpm(spec,4000,.5),engineTorqueAtRpm(spec,4000,1)*.5);
 assert.equal(engineTorqueAtRpm(spec,4000,0),0);
});

test('engine torque rejects missing or physically invalid powertrain specifications',()=>{
 for(const bad of [null,{}, {powerKw:0,torqueNm:300},{powerKw:100,torqueNm:-1}]){
  assert.throws(()=>engineTorqueAtRpm(bad,3000,1),TypeError);
 }
});

test('clutch disengagement isolates the gearbox and engagement transmits bounded torque',()=>{
 const open=calculateClutchTransfer({engineTorqueNm:300,engineOmegaRadS:250,inputOmegaRadS:80,engagement:0,capacityNm:400});
 assert.equal(open.transmittedTorqueNm,0);
 assert.equal(open.slipping,false);
 const engaged=calculateClutchTransfer({engineTorqueNm:300,engineOmegaRadS:250,inputOmegaRadS:80,engagement:1,capacityNm:220});
 assert.equal(engaged.transmittedTorqueNm,220);
 assert.equal(engaged.slipping,true);
 assert.ok(engaged.slipRatio>0);
 const partial=calculateClutchTransfer({engineTorqueNm:300,engineOmegaRadS:100,inputOmegaRadS:95,engagement:.5,capacityNm:400});
 assert.equal(partial.transmittedTorqueNm,150);
 assert.equal(partial.slipping,false);
});

test('gearbox converts engine torque through forward, neutral and reverse ratios',()=>{
 const first=calculateGearboxOutput({engineTorqueNm:200,gear:1});
 near(first.wheelTorqueNm,200*DEFAULT_GEAR_RATIOS[0]*3.9*.9);
 assert.equal(calculateGearboxOutput({engineTorqueNm:200,gear:0}).wheelTorqueNm,0);
 assert.ok(calculateGearboxOutput({engineTorqueNm:200,gear:-1}).wheelTorqueNm<0);
 assert.throws(()=>calculateGearboxOutput({engineTorqueNm:100,gear:99}),RangeError);
 assert.throws(()=>calculateGearboxOutput({engineTorqueNm:100,gear:1,gearRatios:[2,NaN]}),TypeError);
});

test('open differentials split axle torque equally and preserve total torque',()=>{
 for(const drivetrain of ['FWD','RWD','AWD']){
  const wheels=distributeDifferentialTorque(1200,drivetrain,[0,0,0,0]);
  near(wheels.reduce((a,b)=>a+b,0),1200);
  if(drivetrain==='FWD'){near(wheels[0],600);near(wheels[1],600);near(wheels[2],0);near(wheels[3],0);}
  if(drivetrain==='RWD'){near(wheels[0],0);near(wheels[1],0);near(wheels[2],600);near(wheels[3],600);}
  if(drivetrain==='AWD')for(const value of wheels)near(value,300);
 }
});

test('limited-slip torque bias favours the wheel with more available traction without creating torque',()=>{
 const open=distributeDifferentialTorque(1000,'RWD',[0,0,0,0]);
 const limited=distributeDifferentialTorque(1000,'RWD',[0,0,1,0],{limitedSlipBias:2});
 assert.ok(limited[3]>open[3]);
 assert.ok(limited[2]<open[2]);
 near(limited.reduce((a,b)=>a+b,0),1000);
 assert.ok(limited[3]/limited[2]<=2+1e-9);
});

test('AWD front/rear torque split is configurable and conserved',()=>{
 const wheels=distributeDifferentialTorque(800,'AWD',[0,0,0,0],{frontRearBias:.6});
 near(wheels[0]+wheels[1],480);
 near(wheels[2]+wheels[3],320);
 near(wheels.reduce((a,b)=>a+b,0),800);
});

test('automatic gearbox shifts only at configured thresholds and within gear limits',()=>{
 assert.equal(chooseAutomaticGear({rpm:6600,currentGear:2}),3);
 assert.equal(chooseAutomaticGear({rpm:1800,currentGear:3,speedMps:15,throttle:1}),2);
 assert.equal(chooseAutomaticGear({rpm:1800,currentGear:1,speedMps:15,throttle:1}),1);
 assert.equal(chooseAutomaticGear({rpm:7100,currentGear:6}),6);
 assert.equal(chooseAutomaticGear({rpm:1500,currentGear:3,speedMps:1,throttle:1}),3);
 assert.equal(chooseAutomaticGear({rpm:1500,currentGear:3,speedMps:15,throttle:0}),3);
});
