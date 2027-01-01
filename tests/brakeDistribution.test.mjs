import test from 'node:test';
import assert from 'node:assert/strict';
import {distributeBrakeForces} from '../src/brakeDistribution.js';

const base={brake:1,brakeForce:28,loads:[.25,.25,.25,.25],temperatures:[22,22,22,22],surfaceMu:[1,1,1,1],mass:1.15};

test('brake balance applies the configured front/rear bias without changing total requested force',()=>{
 const result=distributeBrakeForces({...base,frontBias:.62});
 assert.ok(result.wheelForces[1]+result.wheelForces[3] > result.wheelForces[0]+result.wheelForces[2]);
 assert.ok(result.totalForce<=28&&result.totalForce>0);
 assert.ok(Math.abs(result.frontBias-.62)<1e-9);
});

test('dynamic load transfer redistributes left/right wheel braking within each axle',()=>{
 const even=distributeBrakeForces({...base,loads:[.25,.25,.25,.25]});
 const transferred=distributeBrakeForces({...base,loads:[.18,.32,.18,.32]});
 assert.ok(transferred.wheelForces[1]>even.wheelForces[1]);
 assert.ok(transferred.wheelForces[3]>even.wheelForces[3]);
 assert.ok(transferred.wheelForces[0]<even.wheelForces[0]);
 assert.ok(transferred.wheelForces[2]<even.wheelForces[2]);
});

test('dynamic pitch load transfer shifts axle brake allocation toward the loaded axle',()=>{
 const even=distributeBrakeForces({...base,loads:[.25,.25,.25,.25]});
 const forward=distributeBrakeForces({...base,loads:[.18,.32,.18,.32]});
 const rear=distributeBrakeForces({...base,loads:[.32,.18,.32,.18]});
 const frontShare=result=>((result.wheelForces[1]+result.wheelForces[3])/result.totalForce);
 assert.ok(frontShare(forward)>frontShare(even),'forward load transfer should increase front axle share');
 assert.ok(frontShare(rear)<frontShare(even),'rearward load transfer should increase rear axle share');
});
test('individual overheated brakes fade independently instead of averaging across wheels',()=>{
 const result=distributeBrakeForces({...base,temperatures:[22,850,22,22]});
 assert.ok(result.wheelForces[1]<result.wheelForces[3]);
 assert.equal(result.wheelFade[0],1);
 assert.ok(result.wheelFade[1]<result.wheelFade[3]);
});

test('each wheel brake force is capped by its own tyre contact capacity',()=>{
 const result=distributeBrakeForces({...base,surfaceMu:[.08,1,1,1],loads:[.25,.25,.25,.25]});
 const rearLeftCapacity=.08*.25*1.15*9.81*2.5;
 assert.ok(result.wheelForces[0]<=rearLeftCapacity+1e-9);
 assert.ok(result.wheelForces.every(Number.isFinite));
});

test('combined cornering demand reserves tyre friction and reduces available braking per wheel',()=>{
 const straight=distributeBrakeForces({...base,lateralForces:[0,0,0,0]});
 const cornering=distributeBrakeForces({...base,lateralForces:[1.5,1.5,1.5,1.5]});
 assert.ok(cornering.totalForce<straight.totalForce,'cornering must consume part of the shared tyre friction budget');
 assert.ok(cornering.wheelForces.every((force,i)=>force<=cornering.wheelCapacities[i]+1e-9));
 assert.ok(cornering.wheelCapacities.every(value=>value>=0&&Number.isFinite(value)));
 assert.ok(cornering.wheelLateralDemand.every(value=>value>=0&&Number.isFinite(value)));
});
test('combined-slip braking preserves full straight-line capacity and clamps extreme lateral demand',()=>{
 const straight=distributeBrakeForces({...base});
 const noDemand=distributeBrakeForces({...base,lateralForces:[0,0,0,0]});
 assert.deepEqual(noDemand.wheelForces,straight.wheelForces);
 const extreme=distributeBrakeForces({...base,lateralForces:[1e9,1e9,1e9,1e9]});
 assert.ok(extreme.wheelForces.every(value=>value===0));
 assert.ok(extreme.totalForce===0);
});

test('airborne wheels cannot transmit road braking force and invalid values recover safely',()=>{
 const airborne=distributeBrakeForces({...base,airborne:true});
 assert.deepEqual(airborne.wheelForces,[0,0,0,0]);
 const invalid=distributeBrakeForces({brake:NaN,brakeForce:Infinity,frontBias:NaN,loads:[NaN,Infinity,0,-1]});
 assert.ok(invalid.wheelForces.every(value=>Number.isFinite(value)&&value>=0));
 assert.equal(invalid.totalForce,0);
 assert.ok(invalid.frontBias>=.4&&invalid.frontBias<=.8);
});

test('under- and over-inflated tyres reduce each wheel brake contact capacity independently',()=>{
 const nominal=distributeBrakeForces({...base,tirePressureGrip:[1,1,1,1]});
 const mixed=distributeBrakeForces({...base,tirePressureGrip:[.9,1,.9,1]});
 assert.ok(mixed.wheelCapacities[0]<nominal.wheelCapacities[0]);
 assert.ok(mixed.wheelCapacities[2]<nominal.wheelCapacities[2]);
 assert.equal(mixed.wheelCapacities[1],nominal.wheelCapacities[1]);
 assert.equal(mixed.wheelCapacities[3],nominal.wheelCapacities[3]);
});

test('thermal brake balance shifts demand away from the hotter axle',()=>{
 const frontHot=distributeBrakeForces({...base,temperatures:[22,820,22,820]});
 const rearHot=distributeBrakeForces({...base,temperatures:[820,22,820,22]});
 assert.ok(frontHot.effectiveFrontBias<frontHot.frontBias,'hot front brakes should move bias rearward');
 assert.ok(rearHot.effectiveFrontBias>rearHot.frontBias,'hot rear brakes should move bias forward');
 assert.ok(frontHot.thermalBiasAdjustment<0&&rearHot.thermalBiasAdjustment>0);
});
test('thermal brake balance is symmetric, bounded and can be disabled',()=>{
 const frontHot=distributeBrakeForces({...base,temperatures:[22,900,22,900]});
 const rearHot=distributeBrakeForces({...base,temperatures:[900,22,900,22]});
 assert.ok(Math.abs(frontHot.thermalBiasAdjustment+rearHot.thermalBiasAdjustment)<1e-9);
 assert.ok(frontHot.effectiveFrontBias>=.4&&frontHot.effectiveFrontBias<=.8);
 const disabled=distributeBrakeForces({...base,temperatures:[22,900,22,900],thermalBiasStrength:0});
 assert.equal(disabled.effectiveFrontBias,disabled.frontBias);
 assert.ok(Math.abs(disabled.thermalBiasAdjustment)<1e-12);
});
test('brake capacity reflects nonlinear tyre load sensitivity during lateral transfer',()=>{
 const even=distributeBrakeForces({...base,brakeForce:100,loadSensitivityExponent:.9});
 const transferred=distributeBrakeForces({...base,brakeForce:100,loads:[.4,.1,.4,.1],loadSensitivityExponent:.9});
 const linear=distributeBrakeForces({...base,brakeForce:100,loads:[.4,.1,.4,.1],loadSensitivityExponent:1});
 assert.ok(transferred.totalForce<linear.totalForce);
 assert.ok(transferred.totalForce<even.totalForce);
 assert.ok(transferred.wheelLoadSensitivityFactors[0]<1);
 assert.ok(transferred.wheelLoadSensitivityFactors[1]>1);
});
