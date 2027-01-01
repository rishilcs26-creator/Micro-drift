import test from 'node:test';
import assert from 'node:assert/strict';
import { readDriveStick, composeGestureControls } from '../src/inputControls.js';

test('joystick steering is progressive and reaches full lock only near the pad edge',()=>{
 const centre=readDriveStick(12,0),middle=readDriveStick(29.4,0),edge=readDriveStick(42,0);
 assert.equal(centre.steer,0);
 assert.ok(middle.steer>0&&middle.steer<.8, 'mid-travel steering must not jump to full lock');
 assert.equal(edge.steer,1);
 assert.equal(readDriveStick(-42,0).steer,-1);
});

test('joystick throttle remains direct and reaches full demand before steering lock',()=>{
 const half=readDriveStick(0,-21),full=readDriveStick(0,-42);
 assert.ok(half.throttle>.35&&half.throttle<.7);
 assert.equal(full.throttle,1);
 assert.equal(full.reverse,false);
});

test('joystick reverse and diagonal travel are bounded and finite',()=>{
 const reverse=readDriveStick(0,42),diagonal=readDriveStick(100,-100);
 assert.equal(reverse.reverse,true);
 assert.equal(reverse.throttle,1);
 assert.ok(Math.hypot(diagonal.x,diagonal.y)<=42.000001);
 for(const value of [diagonal.throttle,diagonal.steer])assert.ok(Number.isFinite(value)&&Math.abs(value)<=1);
});

test('manual reverse gear cannot override forward input in automatic mode',()=>{
 const controls=composeGestureControls({manualGear:-1,autoSequential:true,leftJoystick:{throttle:1,reverse:false,steer:0}});
 assert.equal(controls.reverse,false);
 assert.equal(controls.throttle,1);
});
