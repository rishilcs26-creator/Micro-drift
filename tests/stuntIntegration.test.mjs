import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroDriftEngine } from '../src/engine.js';

test('a player-driven ramp launch completes a scored jump through the engine',()=>{
  const engine=new MacroDriftEngine();
  engine.reset({x:0,z:-2,yaw:0});
  engine.vz=8;
  engine.speed=8;
  const ramp={x:0,z:0,yaw:0,width:8,length:6,height:1.05,minSpeed:4.2,clearance:1.2};
  let launched=false,landed=false,result=engine.snapshot();
  for(let frame=0;frame<360;frame++){
    result=engine.step(1/120,{ramps:[ramp],throttle:0,steer:0});
    launched ||= result.rampLaunches>0;
    if(launched&&result.grounded){landed=true;break;}
  }
  assert.equal(launched,true,'the aligned car should launch from the ramp');
  assert.equal(landed,true,'the jump should return to ground within the simulation window');
  assert.ok(result.stuntScore.totalScore>0,'a completed jump should award stunt points');
  assert.ok(result.stuntScore.lastAward>0);
});

test('ramp launches remain dependent on player alignment and speed',()=>{
  const engine=new MacroDriftEngine();
  engine.reset({x:0,z:-2,yaw:Math.PI/2});
  engine.vz=8;
  engine.speed=8;
  const ramp={x:0,z:0,yaw:0,width:8,length:6,height:1.05,minSpeed:4.2};
  for(let frame=0;frame<90;frame++)engine.step(1/120,{ramps:[ramp],throttle:0,steer:0});
  assert.equal(engine.snapshot().rampLaunches,0,'a sideways approach must not trigger an assisted launch');
});
