import test from 'node:test';
import assert from 'node:assert/strict';
import {stepAbsPressureScales} from '../src/absController.js';
import {distributeBrakeForces} from '../src/brakeDistribution.js';
const base={brake:1,brakeForce:28,loads:[.25,.25,.25,.25],temperatures:[22,22,22,22],surfaceMu:[1,1,1,1],mass:1.15};
test('ABS independently releases pressure on a wheel whose requested brake exceeds grip',()=>{
 const demand=distributeBrakeForces(base);
 const scales=stepAbsPressureScales({current:[1,1,1,1],demand:demand.wheelDemand,capacity:[.3,10,10,10],brake:1,speed:20,dt:1/60});
 assert.ok(scales[0]<scales[1]);assert.equal(scales[1],1);
});
test('ABS pressure recovers progressively after grip margin returns',()=>{
 const scales=stepAbsPressureScales({current:[.5,.5,.5,.5],demand:[1,1,1,1],capacity:[10,10,10,10],brake:1,speed:20,dt:1/60});
 assert.ok(scales.every(v=>v>.5&&v<1));
});
test('ABS stays inactive at low speed, without braking, or when disabled',()=>{
 for(const args of [{speed:1,brake:1},{speed:20,brake:0},{speed:20,brake:1,enabled:false}]){
  const result=stepAbsPressureScales({current:[.7,.8,.9,1],demand:[100,100,100,100],capacity:[1,1,1,1],dt:1/60,...args});
  assert.deepEqual(result,[.7,.8,.9,1]);
 }
});
test('ABS is finite, bounded, and per-wheel under invalid telemetry',()=>{
 const result=stepAbsPressureScales({current:[NaN,Infinity,-1,1],demand:[NaN,Infinity,5,5],capacity:[0,0,1,1],brake:1,speed:10,dt:1/60});
 assert.ok(result.every(v=>Number.isFinite(v)&&v>=.12&&v<=1));
});

test('ABS hysteresis holds pressure in the narrow band between release and reapply thresholds',()=>{
 const held=stepAbsPressureScales({current:[.52,.52,.52,.52],demand:[.86,.86,.86,.86],capacity:[1,1,1,1],brake:1,speed:20,dt:1/60});
 assert.deepEqual(held,[.52,.52,.52,.52]);
});
test('ABS releases above the upper threshold and only reapplies below the lower threshold',()=>{
 const released=stepAbsPressureScales({current:[1,1,1,1],demand:[1.2,1.2,1.2,1.2],capacity:[1,1,1,1],brake:1,speed:20,dt:1/60});
 const held=stepAbsPressureScales({current:released,demand:[.86,.86,.86,.86],capacity:[1,1,1,1],brake:1,speed:20,dt:1/60});
 const reapplied=stepAbsPressureScales({current:released,demand:[.7,.7,.7,.7],capacity:[1,1,1,1],brake:1,speed:20,dt:1/60});
 assert.ok(released.every(value=>value<1));
 assert.deepEqual(held,released);
 assert.ok(reapplied.every((value,index)=>value>released[index]));
});
test('ABS custom hysteresis settings remain finite and bounded',()=>{
 const result=stepAbsPressureScales({current:[.5,.5,.5,.5],demand:[5,5,5,5],capacity:[1,1,1,1],brake:1,speed:20,dt:1/60,releaseThreshold:.9,reapplyThreshold:.7,minPressureScale:.4,releaseRate:40,reapplyRate:8});
 assert.ok(result.every(value=>Number.isFinite(value)&&value>=.12&&value<=1));
});
