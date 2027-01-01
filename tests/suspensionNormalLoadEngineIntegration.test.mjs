import test from 'node:test';
import assert from 'node:assert/strict';
import {MacroDriftEngine} from '../src/engine.js';

test('hard braking immediately transfers normal load to the front axle',()=>{
 const engine=new MacroDriftEngine();
 for(let i=0;i<240;i++)engine.step(1/60,{throttle:1,tractionControl:false});
 const before=engine.snapshot();
 assert.ok(before.speed>8);
 const braking=engine.step(1/60,{brake:1,throttle:0,tractionControl:false});
 const rear=(braking.suspension[0].dynamicLoad+braking.suspension[2].dynamicLoad)/2;
 const front=(braking.suspension[1].dynamicLoad+braking.suspension[3].dynamicLoad)/2;
 assert.ok(front>rear,JSON.stringify({front,rear,loads:braking.suspension.map(w=>w.dynamicLoad)}));
 assert.ok(braking.suspension[1].brakeForce>0&&braking.suspension[3].brakeForce>0);
});
