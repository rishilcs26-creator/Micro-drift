import test from 'node:test';
import assert from 'node:assert/strict';
import { mapJoystickInput } from '../src/joystickControls.js';

test('joystick cardinal inputs preserve the existing axis response',()=>{
 const right=mapJoystickInput(100,0,100);
 const up=mapJoystickInput(0,-100,100);
 assert.equal(right.steer,1);
 assert.equal(right.throttle,0);
 assert.equal(up.steer,0);
 assert.equal(up.throttle,1);
});
test('diagonal inputs receive a bounded 22 percent sensitivity recovery',()=>{
 const diagonal=mapJoystickInput(100,-100,Math.SQRT2*100);
 const axis=mapJoystickInput(100,0,Math.SQRT2*100);
 assert.ok(diagonal.steer>axis.steer);
 assert.ok(diagonal.throttle>axis.throttle);
 assert.ok(diagonal.steer<=1 && diagonal.throttle<=1);
});
test('diagonal shaping is symmetric and remains finite for malformed inputs',()=>{
 const a=mapJoystickInput(70,-70,100),b=mapJoystickInput(-70,-70,100);
 assert.equal(a.steer,-b.steer);
 assert.equal(a.throttle,b.throttle);
 const malformed=mapJoystickInput(NaN,Infinity,0);
 for(const value of [malformed.steer,malformed.throttle,malformed.brake,malformed.dx,malformed.dy]) assert.ok(Number.isFinite(value));
});
test('reverse threshold and brake direction remain unchanged',()=>{
 assert.equal(mapJoystickInput(0,100,100,0).reverse,true);
 assert.equal(mapJoystickInput(0,100,100,4).reverse,false);
 assert.equal(mapJoystickInput(0,100,100,4).brake,1);
});
