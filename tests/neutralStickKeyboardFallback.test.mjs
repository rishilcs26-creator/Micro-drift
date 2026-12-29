import test from 'node:test';
import assert from 'node:assert/strict';
import {composeGestureControls} from '../src/gestureControls.js';

test('keyboard throttle remains available while a touch stick is active but centred',()=>{
 const keys=new Set(['w']);
 const controls=composeGestureControls({keys,leftJoystick:{throttle:0,brake:0,reverse:false,steer:0}});
 assert.ok(controls.throttle>0);
});

test('a deflected active stick still supplies its own throttle and steering',()=>{
 const controls=composeGestureControls({keys:new Set(),leftJoystick:{throttle:.8,brake:0,reverse:false,steer:-.45}});
 assert.equal(controls.throttle,.8);
 assert.equal(controls.steer,-.45);
});
