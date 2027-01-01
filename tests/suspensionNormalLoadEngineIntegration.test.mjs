import test from 'node:test';
import assert from 'node:assert/strict';
import {MacroDriftEngine} from '../src/engine.js';

test('live engine uses single-corner spring residual to bias the corresponding tyre normal load',()=>{
 const engine=new MacroDriftEngine();
 const initial=engine.snapshot().suspension.map(wheel=>wheel.dynamicLoad);
 engine.suspension[0].travel+=.02;
 const snapshot=engine.step(1/120,{});
 const loads=snapshot.suspension.map(wheel=>wheel.dynamicLoad);
 assert.ok(loads[0]>loads[1],`compressed rear-left corner should carry more transient normal load: ${loads}`);
 assert.ok(loads[0]>initial[0]);
 assert.ok(Math.abs(loads.reduce((sum,value)=>sum+value,0)-1)<1e-6);
 assert.ok(snapshot.suspensionSpringLoadCorrections[0]>0);
});

test('airborne engine state bypasses suspension force residual correction',()=>{
 const engine=new MacroDriftEngine();
 engine.airborne=true;
 engine.grounded=false;
 engine.suspension[0].travel+=.03;
 const snapshot=engine.step(1/120,{});
 assert.deepEqual(snapshot.suspensionSpringLoadCorrections,[0,0,0,0]);
});
