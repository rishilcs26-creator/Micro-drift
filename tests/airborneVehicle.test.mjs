import test from 'node:test';
import assert from 'node:assert/strict';
import {MacroDriftEngine} from '../src/engine.js';

test('airborne state reduces tyre grip and steering authority without freezing forward motion',()=>{
 const grounded=new MacroDriftEngine(),airborne=new MacroDriftEngine();
 for(const engine of [grounded,airborne])engine.reset({x:0,z:0,yaw:0});
 const input={throttle:.65,steer:.8,surface:'paper'};
 for(let i=0;i<24;i++){grounded.step(1/60,{...input,airborne:false});airborne.step(1/60,{...input,airborne:true});}
 assert.ok(grounded.speed>0&&airborne.speed>0);
 assert.ok(Math.abs(airborne.yaw)<Math.abs(grounded.yaw));
 assert.ok(airborne.suspension.every(w=>w.load<.2));
});
test('airborne state suppresses launch assist but keeps player throttle responsive',()=>{
 const a=new MacroDriftEngine(),b=new MacroDriftEngine();
 a.step(1/60,{throttle:1,airborne:false});b.step(1/60,{throttle:1,airborne:true});
 assert.ok(a.speed>b.speed);assert.ok(b.speed>0);
});
