import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroDriftEngine } from '../src/engine.js';

test('launch control holds a configurable launch RPM without applying wheel torque',()=>{
 const e=new MacroDriftEngine();
 let state;
 for(let i=0;i<36;i++)state=e.step(1/60,{throttle:1,launchControl:true,tractionControl:false});
 assert.ok(Math.abs(state.rpm-e.config.launchControlRpm)<180,'engine should settle near launch RPM');
 assert.equal(state.speed,0,'launch control must hold the vehicle stationary');
 assert.equal(state.launchControlTorqueFactor,0);
});

test('launch control progressively restores drive torque when released under throttle',()=>{
 const e=new MacroDriftEngine();
 for(let i=0;i<36;i++)e.step(1/60,{throttle:1,launchControl:true,tractionControl:false});
 const first=e.step(1/60,{throttle:1,launchControl:false,tractionControl:false});
 assert.ok(first.launchControlTorqueFactor>=e.config.launchTorqueInitialFactor-0.03);
 assert.ok(first.launchControlTorqueFactor<.7,'torque should not hit full output in one frame');
 let previous=first.launchControlTorqueFactor,state=first;
 for(let i=0;i<8;i++){
  state=e.step(1/60,{throttle:1,launchControl:false,tractionControl:false});
  assert.ok(state.launchControlTorqueFactor>=previous,'launch torque should restore monotonically');
  previous=state.launchControlTorqueFactor;
 }
 assert.ok(state.launchControlTorqueFactor>first.launchControlTorqueFactor);
 for(let i=0;i<40;i++)state=e.step(1/60,{throttle:1,launchControl:false,tractionControl:false});
 assert.equal(state.launchControlTorqueFactor,1,'normal drive torque should be fully restored');
 assert.ok(state.speed>0);
});

test('launch torque release is not armed by a low-speed throttle lift or normal driving release',()=>{
 const e=new MacroDriftEngine();
 e.step(1/60,{throttle:1,launchControl:true});
 const lifted=e.step(1/60,{throttle:0,launchControl:false});
 assert.equal(lifted.launchControlReleaseTimer,0);
 const moving=new MacroDriftEngine();
 for(let i=0;i<120;i++)moving.step(1/60,{throttle:1});
 const before=moving.snapshot();
 moving.step(1/60,{throttle:1,launchControl:true});
 const after=moving.step(1/60,{throttle:1,launchControl:false});
 assert.ok(before.speed>3);
 assert.equal(after.launchControlTorqueFactor,1);
});
