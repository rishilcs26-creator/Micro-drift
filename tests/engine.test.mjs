import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MacroDriftEngine } from '../src/engine.js';

const near=(a,b,tolerance)=>assert.ok(Math.abs(a-b)<=tolerance, `expected ${a} to be within ${tolerance} of ${b}`);

test('starts at a stable idle with finite telemetry',()=>{
  const e=new MacroDriftEngine();
  const s=e.snapshot();
  assert.equal(s.speed,0);
  assert.equal(s.gear,1);
  assert.equal(s.rpm,1050);
  for(const value of Object.values(s))if(typeof value==='number')assert.ok(Number.isFinite(value));
});

test('engine revs through clutch slip before the car reaches speed',()=>{
  const e=new MacroDriftEngine();
  const s=e.step(1/60,{throttle:1});
  assert.ok(s.rpm>e.config.idleRpm);
  assert.ok(s.clutchSlip>0);
  assert.ok(s.speed>0);
});

test('throttle drives the chassis and speedometer from the same velocity',()=>{
  const e=new MacroDriftEngine();
  let s;
  for(let i=0;i<240;i++)s=e.step(1/60,{throttle:1});
  assert.ok(s.speed>7,'car should accelerate to a useful speed');
  near(Math.hypot(s.vx,s.vz),s.speed,1e-9);
  near(s.speedKmh,s.speed*3.6,1e-9);
  assert.ok(s.rpm>=e.config.idleRpm&&s.rpm<=e.config.redlineRpm);
  assert.ok(s.gear>1,'automatic gearbox should shift up');
});

test('braking reduces forward speed without reversing the car',()=>{
  const e=new MacroDriftEngine();
  for(let i=0;i<120;i++)e.step(1/60,{throttle:1});
  const before=e.snapshot().speed;
  let s;
  for(let i=0;i<30;i++)s=e.step(1/60,{throttle:0,brake:1});
  assert.ok(s.speed<before);
  assert.ok(s.speed>=0);
});

test('steering changes heading and produces a curved path',()=>{
  const e=new MacroDriftEngine();
  for(let i=0;i<120;i++)e.step(1/60,{throttle:1,steer:1});
  const s=e.snapshot();
  assert.ok(s.yaw>.1);
  assert.ok(Math.abs(s.x)>.1);
  assert.ok(Number.isFinite(s.slipAngle));
});

test('handbrake deliberately initiates drift and boost spends charge only on request',()=>{
  const e=new MacroDriftEngine();
  for(let i=0;i<300;i++)e.step(1/60,{throttle:1,steer:1,handbrake:true});
  const charged=e.snapshot();
  assert.ok(charged.boostCharge>0,'drifting should build charge');
  assert.ok(charged.drifting,'high-speed hard corner should enter drift');
  for(let i=0;i<90;i++)e.step(1/60,{throttle:0,brake:1});
  e.boostCharge=100;
  const before=e.snapshot().speed;
  let s;
  for(let i=0;i<30;i++)s=e.step(1/60,{throttle:1,steer:0,boost:true});
  assert.ok(s.boostCharge<100,'boost must consume charge');
  assert.ok(s.speed>before,'boost should add drive force');
});

test('track boundaries clamp position and damp collision velocity',()=>{
  const e=new MacroDriftEngine();
  for(let i=0;i<600;i++)e.step(1/60,{throttle:1,steer:1},{minX:-1,maxX:1,minZ:-1,maxZ:1});
  const s=e.snapshot();
  assert.ok(s.x<=1&&s.x>=-1);
  assert.ok(s.z<=1&&s.z>=-1);
  assert.ok(Number.isFinite(s.speed));
});

test('bad inputs and long frame gaps cannot poison the simulation',()=>{
  const e=new MacroDriftEngine();
  e.step(NaN,{throttle:NaN,brake:Infinity,steer:-Infinity});
  for(let i=0;i<300;i++){
    const s=e.step(i===0?10:1/60,{throttle:i%2?1:0,steer:i%3?0.7:-0.7});
    for(const value of Object.values(s))if(typeof value==='number')assert.ok(Number.isFinite(value));
  }
});

test('simulation remains close at 30 and 60 frames per second',()=>{
  const a=new MacroDriftEngine(),b=new MacroDriftEngine();
  for(let i=0;i<120;i++)a.step(1/60,{throttle:1,steer:.35});
  for(let i=0;i<60;i++)b.step(1/30,{throttle:1,steer:.35});
  near(a.snapshot().speed,b.snapshot().speed,.15);
  near(a.snapshot().yaw,b.snapshot().yaw,.08);
});

test('rendered controls contain no rejected joystick or throttle model',async()=>{
  const [html,css,main]=await Promise.all([
    readFile(new URL('../index.html',import.meta.url),'utf8'),
    readFile(new URL('../style.css',import.meta.url),'utf8'),
    readFile(new URL('../src/main.js',import.meta.url),'utf8')
  ]);
  for(const source of [html,css,main]){
    assert.doesNotMatch(source,/joystick|throttle-zone|joy-knob/i);
  }
  assert.match(html,/DRIVER CONTROLLED/);
  assert.match(main,/deviceorientation/);
  assert.match(main,/state\.throttle\*100/);
  assert.match(main,/addEventListener\('touchstart',down/);
  assert.match(main,/addEventListener\('pointerdown',down/);
});
test('steering alone never triggers a drift',()=>{const e=new MacroDriftEngine();for(let i=0;i<300;i++)e.step(1/60,{throttle:1,steer:1});assert.equal(e.snapshot().drifting,false);});
test('engine wheel radius matches the rendered toy-car tyres',()=>{
  const e=new MacroDriftEngine();
  assert.equal(e.config.wheelRadius,.28);
});


test('boost request remains separate from boost activation feedback',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(main,/boostRequested:false, boostActive:false/);
  assert.match(main,/boost:state\.boostRequested/);
  assert.match(main,/state\.boostActive=sim\.boostActive/);
  assert.doesNotMatch(main,/state\.boost=sim\.boostActive/);
});


test('full throttle launches from the actual desk-circuit start position',()=>{
  const e=new MacroDriftEngine();
  let s=e.reset({x:0,z:3.5,yaw:0});
  for(let i=0;i<60;i++)s=e.step(1/60,{throttle:1},{minX:-7.1,maxX:7.1,minZ:-8.2,maxZ:8.2});
  assert.ok(s.speed>1,'car must move from the starting grid within one second');
  assert.ok(s.z>3.5,'car must advance down the track');
});
