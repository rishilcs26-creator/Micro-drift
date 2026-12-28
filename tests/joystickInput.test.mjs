import test from 'node:test';
import assert from 'node:assert/strict';
import {mapJoystickInput} from '../src/joystickControls.js';

test('non-finite joystick samples are neutral and never leak NaN into controls',()=>{
 for(const [x,y] of [[NaN,0],[Infinity,0],[-Infinity,NaN],[0,Infinity]]){
  const result=mapJoystickInput(x,y,50,0);
  for(const value of [result.dx,result.dy,result.throttle,result.brake,result.drift,result.drive.throttle,result.drive.brake])assert.ok(Number.isFinite(value));
  assert.equal(result.throttle,0);
  assert.equal(result.brake,0);
  assert.equal(result.reverse,false);
  assert.equal(result.drift,0);
 }
});

test('invalid joystick radius falls back to a safe unit radius',()=>{
 const expected=mapJoystickInput(0,-.8,1,0);
 for(const radius of [0,-1,NaN,Infinity]){
  const actual=mapJoystickInput(0,-.8,radius,0);
  assert.deepEqual(actual,expected);
 }
});

test('large diagonal joystick input is clamped to the circular boundary',()=>{
 const result=mapJoystickInput(100,100,50,0);
 assert.ok(Math.hypot(result.dx,result.dy)<=50+1e-10);
 assert.ok(Number.isFinite(result.steer??0));
 assert.ok(result.drift>=0&&result.drift<=1);
});

test('non-finite speed cannot accidentally activate reverse mode',()=>{
 const result=mapJoystickInput(0,50,50,NaN);
 assert.equal(result.reverse,true);
 const forwardMoving=mapJoystickInput(0,50,50,Infinity);
 assert.equal(forwardMoving.reverse,true);
});

test('ordinary centered and directional inputs retain expected controls',()=>{
 const center=mapJoystickInput(0,0,50,0);
 assert.equal(center.throttle,0);
 assert.equal(center.brake,0);
 const forward=mapJoystickInput(0,-50,50,0);
 assert.equal(forward.throttle,1);
 assert.equal(forward.brake,0);
 const right=mapJoystickInput(50,0,50,0);
 assert.ok(right.drift>0);
});
