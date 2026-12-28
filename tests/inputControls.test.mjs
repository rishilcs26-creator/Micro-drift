import test from 'node:test';
import assert from 'node:assert/strict';
import { readDriveStick } from '../src/inputControls.js';

test('drive stick clamps diagonal displacement to the configured radial travel',()=>{
 const input=readDriveStick(42,42,{maxTravel:42});
 assert.ok(Math.hypot(input.x,input.y)<=42.000001);
 assert.ok(input.steer>0);
 assert.ok(input.reverse);
});

test('drive stick ignores non-finite pointer samples instead of emitting NaN',()=>{
 for(const input of [readDriveStick(NaN,Infinity),readDriveStick(-Infinity,NaN)]){
  for(const key of ['x','y','throttle','brake','steer'])assert.ok(Number.isFinite(input[key]),JSON.stringify(input));
  assert.equal(input.throttle,0);
  assert.equal(input.steer,0);
  assert.equal(input.reverse,false);
 }
});

test('drive stick safely handles invalid and very small travel settings',()=>{
 const fallback=readDriveStick(0,-42,{maxTravel:0,deadzone:NaN});
 assert.equal(fallback.throttle,1);
 const tiny=readDriveStick(0,-1,{maxTravel:1,deadzone:100});
 assert.ok(Number.isFinite(tiny.throttle));
 assert.ok(tiny.throttle>=0&&tiny.throttle<=1);
});

test('drive stick deadzone suppresses tiny movement and preserves full-axis saturation',()=>{
 assert.equal(readDriveStick(4,-4).throttle,0);
 assert.equal(readDriveStick(0,-42).throttle,1);
 assert.equal(readDriveStick(42,0).steer,1);
 assert.equal(readDriveStick(-42,0).steer,-1);
});

test('drive stick reports reverse only for a strong downward axis',()=>{
 assert.equal(readDriveStick(0,5).reverse,false);
 assert.equal(readDriveStick(0,42).reverse,true);
});
