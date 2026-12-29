import test from 'node:test';
import assert from 'node:assert/strict';
import {MacroDriftEngine} from '../src/engine.js';

test('airborne state is driven by the engine vertical simulation, not a visual override',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});
 assert.equal(engine.snapshot().grounded,true);assert.equal(engine.snapshot().airborne,false);
 engine.step(1/60,{throttle:.6});assert.equal(engine.snapshot().grounded,true);
});
test('airborne engine keeps player throttle and steering inputs live',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});
 engine.height=1;engine.verticalVelocity=2;engine.grounded=false;
 const s=engine.step(1/60,{throttle:1,steer:.5});
 assert.equal(s.airborne,true);assert.ok(s.speed>0);assert.ok(s.steer>0&&s.steer<.5,'airborne steering should respond progressively without snapping');
});
