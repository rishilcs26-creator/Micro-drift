import test from 'node:test';
import assert from 'node:assert/strict';
import {
 LIVE_ENGINE_WHEEL_ORDER,FULL_SCALE_WHEEL_ORDER,
 liveWheelArrayToFullScale,fullScaleWheelArrayToLive,
 mapLiveWheelTelemetryToFullScale
} from '../src/fullScaleWheelOrder.js';

test('declares the existing live and full-scale corner conventions explicitly',()=>{
 assert.deepEqual(LIVE_ENGINE_WHEEL_ORDER,['RL','FL','RR','FR']);
 assert.deepEqual(FULL_SCALE_WHEEL_ORDER,['FL','FR','RL','RR']);
});

test('maps live wheel arrays into full-scale FL FR RL RR order',()=>{
 assert.deepEqual(liveWheelArrayToFullScale([10,20,30,40]),[20,40,10,30]);
});

test('inverse mapping restores the live engine order',()=>{
 const live=[10,20,30,40];
 assert.deepEqual(fullScaleWheelArrayToLive(liveWheelArrayToFullScale(live)),live);
});

test('maps wheel speed and brake torque telemetry with the same explicit convention',()=>{
 const result=mapLiveWheelTelemetryToFullScale({
  wheelAngularSpeedsRadS:[-1,2,-3,4],
  brakeTorquesNm:[100,200,300,400]
 });
 assert.deepEqual(result.wheelAngularSpeedsRadS,[2,4,-1,-3]);
 assert.deepEqual(result.brakeTorquesNm,[200,400,100,300]);
 assert.equal(result.wheelOrder,FULL_SCALE_WHEEL_ORDER);
});

test('rejects arrays that do not describe all four corners',()=>{
 assert.throws(()=>liveWheelArrayToFullScale([1,2,3]),TypeError);
 assert.throws(()=>fullScaleWheelArrayToLive([1,2,3,4,5]),TypeError);
 assert.throws(()=>mapLiveWheelTelemetryToFullScale({wheelAngularSpeedsRadS:[1,2,3,4],brakeTorquesNm:[1,2]}),TypeError);
});

test('mapping is immutable and does not mutate source telemetry',()=>{
 const source=[1,2,3,4];
 const mapped=liveWheelArrayToFullScale(source);
 assert.deepEqual(source,[1,2,3,4]);
 assert.ok(Object.isFrozen(mapped));
});
