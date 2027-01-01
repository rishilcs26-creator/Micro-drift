import test from 'node:test';
import assert from 'node:assert/strict';
import {MacroDriftEngine} from '../src/engine.js';

test('production engine does not let lagging spring travel reverse predicted braking load transfer',()=>{
 const engine=new MacroDriftEngine();
 for(let i=0;i<240;i++)engine.step(1/60,{throttle:1,tractionControl:false});
 const before=engine.snapshot();
 assert.ok(before.speed>8);
 const braking=engine.step(1/60,{brake:1,throttle:0,tractionControl:false});
 const rear=(braking.suspension[0].dynamicLoad+braking.suspension[2].dynamicLoad)/2;
 const front=(braking.suspension[1].dynamicLoad+braking.suspension[3].dynamicLoad)/2;
 assert.ok(front>rear, 'braking onset must transfer load toward the front axle');
 assert.deepEqual(braking.suspensionSpringLoadCorrections,[0,0,0,0]);
 assert.ok(braking.suspension.every(w=>Number.isFinite(w.dynamicLoad)&&w.dynamicLoad>0));
});

test('production engine keeps acceleration-derived corner loads when suspension travel is transiently displaced',()=>{
 const engine=new MacroDriftEngine();
 engine.suspension[0].travel+=.02;
 const snapshot=engine.step(1/120,{});
 assert.deepEqual(snapshot.suspensionSpringLoadCorrections,[0,0,0,0]);
 assert.ok(Math.abs(snapshot.suspension.reduce((sum,w)=>sum+w.dynamicLoad,0)-1)<1e-6);
});
