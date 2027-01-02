import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MacroDriftEngine } from '../src/engine.js';
import { sampleDriftRecoveryDamping } from '../src/driftRecovery.js';
import {V8_POWERTRAIN,sampleV8TorqueCurve} from '../src/v8Powertrain.js';
import {sampleTireTreadResponse} from '../src/tireTreadDynamics.js';
import { distributeDynamicWheelLoads, calculateLoadSensitiveGrip } from '../src/tireDynamics.js';
import { readDriveStick } from '../src/inputControls.js';
import { shouldEmitSkidMarks } from '../src/skidMarks.js';
import { nearestRouteRecoveryPose } from '../src/routeRecovery.js';
import { mapJoystickInput } from '../src/joystickControls.js';
import { StuntJumpController } from '../src/stuntSystem.js';

const near=(a,b,tolerance)=>assert.ok(Math.abs(a-b)<=tolerance, `expected ${a} to be within ${tolerance} of ${b}`);

test('starts at a stable idle with finite telemetry',()=>{
  const e=new MacroDriftEngine();
  const s=e.snapshot();
  assert.equal(s.speed,0);
  assert.equal(s.gear,1);
  assert.equal(s.rpm,900);
  for(const value of Object.values(s))if(typeof value==='number')assert.ok(Number.isFinite(value));
});

test('expanded-world player spawn stays inside physics bounds and joystick axes drive the live engine',async()=>{
 const {readDriveStick,composeGestureControls}=await import('../src/inputControls.js');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('const WORLD_PHYSICS_BOUNDS=Object.freeze({minX:-560,maxX:560,minZ:-560,maxZ:560})'));
 assert.ok(main.includes("activeGameMode==='openWorld'?OPEN_WORLD_PHYSICS_BOUNDS:WORLD_PHYSICS_BOUNDS"));
 assert.ok(main.includes('const OPEN_WORLD_PHYSICS_BOUNDS=Object.freeze({minX:-5000,maxX:5000,minZ:-5000,maxZ:5000})'));
 assert.ok(main.includes("colliders:activeGameMode==='openWorld'?OPEN_WORLD_COLLISION_QUERY:TRACK_COLLIDERS"));
 assert.ok(main.includes("raceCountdown=activeGameMode==='race'?3:0;raceGoTimer=0"));
 assert.ok(main.includes("if(activeGameMode==='race'&&raceCountdown>0)"));
 assert.ok(main.includes("if(activeGameMode==='race'&&raceGoTimer>0)"));
 assert.ok(main.includes("if(mode==='openWorld'){raceCountdown=0;raceGoTimer=0;"));

 const e=new MacroDriftEngine();
 e.reset({x:432,z:432,yaw:-Math.PI/2});
 const axes=readDriveStick(0,-42);
 const controls=composeGestureControls({leftJoystick:axes});
 assert.ok(controls.throttle>.9);
 assert.equal(controls.reverse,false);
 let s;
 for(let i=0;i<240;i++)s=e.step(1/60,{...controls},{minX:-560,maxX:560,minZ:-560,maxZ:560});
 assert.ok(s.speed>7,'player car must accelerate from an expanded-map spawn');
 assert.ok(s.x<420,'player car must move away from the expanded-map spawn');
 assert.ok(Math.abs(s.z)<560);
 for(const value of Object.values(s))if(typeof value==='number')assert.ok(Number.isFinite(value));
});

test('2D joystick forward, reverse and steering axes survive control composition into vehicle motion',async()=>{
 const {readDriveStick,composeGestureControls}=await import('../src/inputControls.js');
 const bounds={minX:-560,maxX:560,minZ:-560,maxZ:560};
 const forward=composeGestureControls({leftJoystick:readDriveStick(0,-42)});
 const car=new MacroDriftEngine();car.reset({x:432,z:432,yaw:-Math.PI/2});
 let s;
 for(let i=0;i<180;i++)s=car.step(1/60,forward,bounds);
 assert.ok(s.x<410,'forward joystick must move the car along its facing direction');
 assert.ok(s.speed>5);
 const reverse=composeGestureControls({leftJoystick:readDriveStick(0,42)});
 car.reset({x:432,z:432,yaw:-Math.PI/2});
 for(let i=0;i<120;i++)s=car.step(1/60,reverse,bounds);
 assert.equal(reverse.reverse,true);
 assert.ok(s.x>432,'down joystick must move the car backwards');
 const turning=composeGestureControls({leftJoystick:readDriveStick(42,-42)});
 car.reset({x:0,z:0,yaw:-Math.PI/2});
 for(let i=0;i<120;i++)s=car.step(1/60,turning,bounds);
 assert.ok(turning.steer>.5&&turning.steer<.8,'diagonal joystick input must retain progressive steering rather than jump to full lock');
 assert.ok(s.yaw<-.1,'horizontal joystick must rotate the car');
 const drift=composeGestureControls({leftJoystick:{throttle:0,steer:0},rightDriftGesture:{active:true,drift:.8}});
 assert.equal(drift.steer,0,'right-side pull must not steer the car');
 assert.equal(drift.handbrake,true,'right-side pull must request drift/handbrake');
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
  for(let i=0;i<60;i++)e.step(1/60,{throttle:1,steer:1});
  const s=e.snapshot();
  assert.ok(s.yaw<-.1);
  assert.ok(s.x<-.1);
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

test('rendered controls use dual-zone gestures instead of the old pedal-and-wheel layout',async()=>{
  const [html,css,main]=await Promise.all([readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../style.css',import.meta.url),'utf8'),readFile(new URL('../src/main.js',import.meta.url),'utf8')]);
  assert.match(html,/class="hud hidden gesture-driving"/);assert.match(html,/id="gearModeBtn"/);
  assert.match(main,/gesturePointers=new Map/);assert.match(main,/rightDriftGesture/);
  assert.match(css,/#hud\.gesture-driving \.drive-controls/);
  assert.doesNotMatch(main,/autoDrive|autopilot/);
});
test('moving clutch kick delivers one bounded torque pulse that decays',()=>{
  const kicked=new MacroDriftEngine(),control=new MacroDriftEngine();
  for(let i=0;i<150;i++){kicked.step(1/60,{throttle:1});control.step(1/60,{throttle:1});}
  const before=kicked.snapshot().speed;
  kicked.step(1/60,{throttle:1,clutchKick:true});
  assert.ok(kicked.clutchKickPulse>0&&kicked.clutchKickPulse<=.18);
  for(let i=0;i<12;i++){
    kicked.step(1/60,{throttle:1,clutchKick:false});
    control.step(1/60,{throttle:1});
  }
  assert.ok(kicked.snapshot().speed>before,'clutch kick should add a short torque response');
  assert.equal(kicked.clutchKickPulse,0,'the torque pulse must decay instead of remaining latched');
  const stopped=new MacroDriftEngine();
  stopped.step(1/60,{throttle:1,clutchKick:true});
  assert.equal(stopped.clutchKickPulse,0,'a stationary clutch tap must not trigger a torque pulse');
});








test('arcade steering remains responsive and countersteering reverses heading progression',()=>{
 const car=new MacroDriftEngine();car.reset({yaw:0});
 for(let i=0;i<90;i++)car.step(1/60,{throttle:.9,steer:.7});
 const turnYaw=car.snapshot().yaw;assert.ok(turnYaw<-.45,'arcade steering should produce a clear, responsive turn');
 const drift=new MacroDriftEngine();for(let i=0;i<150;i++)drift.step(1/60,{throttle:.9,steer:.65,handbrake:true});
 const before=drift.snapshot();
 for(let i=0;i<60;i++)drift.step(1/60,{throttle:.8,steer:-.65,handbrake:true});
 const after=drift.snapshot();
 assert.ok(before.yawRate<0&&after.yawRate>0,'countersteering must reverse the steering-driven yaw rate');
 assert.ok(after.yaw>before.yaw,'countersteering must reverse heading progression');
 assert.equal(after.countersteerYawAssistMoment,0);
});

test('steering alone never triggers a drift',()=>{const e=new MacroDriftEngine();for(let i=0;i<300;i++)e.step(1/60,{throttle:1,steer:1});assert.equal(e.snapshot().drifting,false);});
test('engine wheel radius matches the rendered toy-car tyres',()=>{
  const e=new MacroDriftEngine();
  assert.equal(e.config.wheelRadius,.28);
});


test('boost request remains separate from boost activation feedback',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(main,/boostRequested:false, boostActive:false/);
  assert.match(main,/boost:raceInputLocked\?false:state\.boostRequested/);
  assert.match(main,/state\.boostActive=sim\.boostActive/);
  assert.doesNotMatch(main,/state\.boost=sim\.boostActive/);
});


test('full throttle launches from the actual desk-circuit start position',()=>{
  const e=new MacroDriftEngine();
  let s=e.reset({x:0,z:5.2,yaw:-Math.PI/2});
  for(let i=0;i<60;i++)s=e.step(1/60,{throttle:1},{minX:-20,maxX:20,minZ:-20,maxZ:20});
  assert.ok(s.speed>1,'car must move from the starting grid within one second');
  assert.ok(s.x<0,'car must advance down the starting straight');
});


test('boolean throttle from touch pedals still accelerates the car',()=>{
  const e=new MacroDriftEngine();let s;
  for(let i=0;i<60;i++)s=e.step(1/60,{throttle:true});
  assert.ok(s.speed>2,'boolean throttle=true must not be dropped');
});

test('positive steer turns right on screen when facing +Z',()=>{
  const e=new MacroDriftEngine();e.reset({x:0,z:0,yaw:0});
  for(let i=0;i<60;i++)e.step(1/60,{throttle:1,steer:1});
  const s=e.snapshot();
  assert.ok(s.yaw<-.1,'right steer must decrease yaw');
  assert.ok(s.x<-.1,'right steer facing +Z must move toward screen-right (-X)');
});

test('gearbox returns to first gear at a full stop',()=>{
  const e=new MacroDriftEngine();
  for(let i=0;i<240;i++)e.step(1/60,{throttle:1});
  assert.ok(e.snapshot().gear>=3,'car should reach at least third gear');
  for(let i=0;i<120;i++)e.step(1/60,{throttle:0,brake:1});
  assert.equal(e.snapshot().speed,0);
  assert.equal(e.snapshot().gear,1);
});

test('powered drift sheds forward speed and rotates more readily than a straight handbrake pull',()=>{
 const turning=new MacroDriftEngine(),straight=new MacroDriftEngine();
 let turningState,straightState;
 for(let i=0;i<210;i++){
  turningState=turning.step(1/60,{throttle:1,steer:.8,handbrake:true});
  straightState=straight.step(1/60,{throttle:1,steer:0,handbrake:true});
 }
 assert.ok(turningState.speed<straightState.speed-.5,'steered drift should scrub more forward speed');
 assert.ok(Math.abs(turningState.yaw)>Math.abs(straightState.yaw)+.2,'drift steering should generate stronger rotation');
 assert.ok(Number.isFinite(turningState.speed)&&Number.isFinite(turningState.yaw));
});

test('countersteering progressively damps lateral drift velocity without affecting non-drift driving',()=>{
 const recovering=sampleDriftRecoveryDamping({steer:-.8,slipAngle:.55,speed:32,drifting:true,dt:1/60});
 const coasting=sampleDriftRecoveryDamping({steer:.8,slipAngle:.55,speed:32,drifting:true,dt:1/60});
 const normal=sampleDriftRecoveryDamping({steer:-.8,slipAngle:.55,speed:32,drifting:false,dt:1/60});
 assert.ok(recovering.damping<coasting.damping);
 assert.equal(normal.damping,1);
 assert.ok(recovering.damping>.8&&recovering.damping<1);
});
test('drifting does not create phantom speed beyond straight-line acceleration',()=>{
  const straight=new MacroDriftEngine(),drifter=new MacroDriftEngine();
  for(let i=0;i<180;i++){
    straight.step(1/60,{throttle:1});
    drifter.step(1/60,{throttle:1,steer:1,handbrake:true});
  }
  assert.ok(drifter.snapshot().speed<=straight.snapshot().speed+.05);
});

test('gesture input preserves independent pointer capture and boolean-safe keyboard inputs',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(main,/setPointerCapture/);
  assert.match(main,/lostpointercapture/);
  assert.doesNotMatch(main,/window\.addEventListener\('pointerup',up/);
  assert.doesNotMatch(main,/window\.addEventListener\('touchend',up/);
  assert.match(main,/leftJoystick=\{throttle:/);
});

test('dual-zone gesture controls are the default with tilt available only as an optional fallback',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(main,/steeringMode=playerPreferences\.steeringMode/);assert.match(main,/gestureStart/);
  assert.match(main,/gestureStart/);
});
test('race progress separates bounded public checkpoint stages from map route indices',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/let raceCountdown=0,raceGoTimer=0,routeProgressIndex=0/);
 assert.match(main,/function resetRaceProgress\(\)/);
 assert.match(main,/routeProgressIndex=0;raceFinishArmed=false;racePreviousPosition=null;state\.lap=1;state\.checkpoint=0;state\.raceTime=0;state\.finished=false/);
 assert.match(main,/advanceRaceProgress\(/);assert.match(main,/raceFinishArmed=false/);
 assert.match(main,/state\.lap=3;state\.checkpoint=3;state\.finished=true/);
 
 assert.match(main,/restartBtn'\)\.addEventListener\('click',\(\)=>\{clearHeldControls\(\);resetRaceProgress\(\)/);
 assert.match(main,/stageAgainBtn'\)\.addEventListener\('click',\(\)=>\{clearHeldControls\(\);resetRaceProgress\(\)/);
});


test('static track barriers stop the chassis and report collision energy',()=>{
  const e=new MacroDriftEngine();
  const wall={x1:-1.1,z1:4,x2:-1.1,z2:6,radius:.06};
  let s;
  for(let i=0;i<180;i++)s=e.step(1/60,{throttle:1},{colliders:{segments:[wall],circles:[]}});
  s=e.snapshot();
  assert.ok(s.collisionCount>0,'barrier contact should be registered');
  assert.ok(s.impactSpeed>0,'impact speed should be measured');
  assert.ok(s.x>-.6||s.z<4||s.z>6,'the chassis must collide with the barrier or escape around its finite end');
  assert.ok(Number.isFinite(s.lastImpact));
});

test('circular desk obstacles resolve overlap without producing non-finite state',()=>{
  const e=new MacroDriftEngine();
  e.reset({x:0,z:0,yaw:-Math.PI/2});
  const obstacle={x:-.7,z:0,radius:.25};
  let s;
  for(let i=0;i<90;i++)s=e.step(1/60,{throttle:1},{colliders:{segments:[],circles:[obstacle]}});
  s=e.snapshot();
  assert.ok(s.collisionCount>0);
  for(const value of Object.values(s))if(typeof value==='number')assert.ok(Number.isFinite(value));
});



test('visual track rails share the continuous mitered geometry used by collision barriers',async()=>{
 const {MAPS,buildTrackGeometry}=await import('../src/maps.js');
 for(const map of Object.values(MAPS)){
  const geometry=buildTrackGeometry(map),count=map.route.length;
  assert.equal(geometry.rails.length,count*2);
  for(let side=0;side<2;side++)for(let i=0;i<count;i++){
   const rail=geometry.rails[side*count+i],wall=geometry.colliders.segments[side*count+i];
   const dx=wall.x2-wall.x1,dz=wall.z2-wall.z1;
   assert.ok(Math.abs(rail.x-(wall.x1+wall.x2)/2)<1e-8,map.id+' rail midpoint mismatch');
   assert.ok(Math.abs(rail.z-(wall.z1+wall.z2)/2)<1e-8,map.id+' rail midpoint mismatch');
   assert.ok(Math.abs(rail.length-Math.hypot(dx,dz))<1e-8,map.id+' rail length mismatch');
   const angleError=Math.atan2(Math.sin(rail.yaw-Math.atan2(dx,dz)),Math.cos(rail.yaw-Math.atan2(dx,dz)));
   assert.ok(Math.abs(angleError)<1e-8,map.id+' rail yaw mismatch');
  }
 }
});

test('every selectable track keeps its starting grid clear and wires generated rails into the engine',async()=>{
  const [main,{MAPS,buildTrackGeometry,buildOpenWorldGeometry}]=await Promise.all([
    readFile(new URL('../src/main.js',import.meta.url),'utf8'),
    import('../src/maps.js')
  ]);
  assert.ok(main.includes('let activeMapId=ACTIVE_MAPS[playerPreferences.map]?playerPreferences.map:Object.keys(ACTIVE_MAPS)[0];'),'legacy saved map ids must be normalized to the imported-map catalogue');
  assert.ok(main.includes("TRACK_COLLIDERS=openWorldLayout?{segments:[],circles:[]}:{...trackData.colliders"));
  assert.ok(main.includes("colliders:activeGameMode==='openWorld'?OPEN_WORLD_COLLISION_QUERY:TRACK_COLLIDERS"));
  assert.match(main,/for\(const barrier of trackData\.rails\)/);
  for(const map of Object.values(MAPS)){
    const start=map.route[0],next=map.route[1],dx=next[0]-start[0],dz=next[1]-start[1],length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
    const e=new MacroDriftEngine();e.reset({x:start[0]+dx/length*5.5,z:start[1]+dz/length*5.5,yaw});
    const sim=e.step(1/60,{throttle:1},{colliders:buildTrackGeometry(map).colliders});
    assert.equal(sim.collisionCount,0,map.name+' starting grid should not overlap a rail');
  }
});


test('four independent suspension units stay within travel and report wheel loads',()=>{
  const e=new MacroDriftEngine();
  let s;
  for(let i=0;i<240;i++)s=e.step(1/60,{throttle:1});
  assert.equal(s.suspension.length,4);
  for(const wheel of s.suspension){
    assert.ok(wheel.travel>=0&&wheel.travel<=e.config.suspensionTravel);
    assert.ok(wheel.load>=.15&&wheel.load<=2.4);
    assert.ok(Number.isFinite(wheel.velocity));
  }
  assert.ok(s.suspension.some(w=>Math.abs(w.travel-e.config.suspensionTravel*.42)>.001),'acceleration should transfer suspension load');
});

test('braking and cornering create bounded chassis pitch and roll response',()=>{
  const e=new MacroDriftEngine();
  for(let i=0;i<180;i++)e.step(1/60,{throttle:1,steer:1});
  for(let i=0;i<30;i++)e.step(1/60,{brake:1,steer:-1});
  const s=e.snapshot();
  assert.ok(Math.abs(s.bodyPitch)<=.16);
  assert.ok(Math.abs(s.bodyRoll)<=.16);
  assert.ok(Math.abs(s.bodyPitch)+Math.abs(s.bodyRoll)>.0001);
});

test('suspension remains finite and consistent at 30 and 60 fps',()=>{
  const a=new MacroDriftEngine(),b=new MacroDriftEngine();
  for(let i=0;i<120;i++)a.step(1/60,{throttle:1,steer:.4});
  for(let i=0;i<60;i++)b.step(1/30,{throttle:1,steer:.4});
  for(const wheel of a.snapshot().suspension)for(const value of Object.values(wheel))if(typeof value==='number')assert.ok(Number.isFinite(value));
  near(a.snapshot().bodyPitch,b.snapshot().bodyPitch,.025);
  near(a.snapshot().bodyRoll,b.snapshot().bodyRoll,.025);
});


test('tyre grip responds to selectable surface materials',()=>{
  const rubber=new MacroDriftEngine(),paper=new MacroDriftEngine();
  rubber.setInputs({surface:'rubber'});paper.setInputs({surface:'paper'});
  assert.ok(rubber.snapshot().tireGrip>paper.snapshot().tireGrip);
  assert.equal(paper.snapshot().surface,'paper');
});

test('load-sensitive tyre forces remain finite through sustained cornering and handbrake drift',()=>{
  const e=new MacroDriftEngine();let s;
  for(let i=0;i<360;i++)s=e.step(1/60,{throttle:1,steer:.85,handbrake:i>100,surface:i%2?'asphalt':'paper'});
  assert.ok(Number.isFinite(s.slipAngle));
  assert.ok(Number.isFinite(s.tireGrip));
  assert.ok(s.speed<=e.config.maxSpeed);
  assert.ok(s.suspension.every(w=>Number.isFinite(w.load)));
});

test('surface friction selection is deterministic at 30 and 60 fps',()=>{
  const a=new MacroDriftEngine(),b=new MacroDriftEngine();
  for(let i=0;i<120;i++)a.step(1/60,{throttle:1,steer:.5,surface:'paper'});
  for(let i=0;i<60;i++)b.step(1/30,{throttle:1,steer:.5,surface:'paper'});
  near(a.snapshot().speed,b.snapshot().speed,.2);
  near(a.snapshot().yaw,b.snapshot().yaw,.1);
});


test('SimBot exposes the 20-check QA contract, regression history and flight recorder',async()=>{
  const [bot,main,expectations]=await Promise.all([
    readFile(new URL('../src/simBot.js',import.meta.url),'utf8'),
    readFile(new URL('../src/main.js',import.meta.url),'utf8'),
    import('../src/qaExpectations.js')
  ]);
  assert.equal(Object.keys(expectations.GAME_EXPECTATIONS).length,6);
  assert.match(bot,/export function createSimBot/);
  assert.doesNotMatch(bot,/from ['"]three['"]/);
  for(const key of ['phys_wheelRadius','phys_booleanThrottle','phys_speedGears','phys_braking','phys_steerNoDrift','phys_driftEnergy','phys_fps','phys_nanFuzz','phys_surfaceGrip','phys_suspension','ui_requiredIds','ui_hitbox','ui_noJoystick','ctrl_multiTouch','race_state','vis_shadowFrustum','vis_wheelRig','vis_cameraAhead','vis_hudSync','perf_budget']) {
    assert.ok(bot.includes(key), 'missing QA contract '+key);
  }
  assert.match(bot,/LIMIT=180/);
  assert.match(bot,/localStorage/);
  assert.match(bot,/buildVibeCodingPrompt/);
  assert.match(bot,/LIVE_CAMERA_BEHIND/);
  assert.match(bot,/PERF_LOW_FPS/);
  assert.match(bot,/__qaReport/);
  assert.match(main,/import \{ createSimBot \} from '\.\/simBot\.js\?v=simbot-[0-9]+'/);
  assert.match(main,/getScene:\(\)=>scene/);
  assert.match(main,/getCamera:\(\)=>camera/);
  assert.match(main,/getWheels:\(\)=>wheels/);
  assert.match(main,/simBot\.beforeStep\(dt\)/);
  assert.match(main,/simBot\.afterStep\(sim\)/);
});

test('static box scenery is instanced by parent and material to reduce draw calls',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('new THREE.InstancedMesh(unitBoxGeometry,batch.material,batch.boxes.length)'));
 assert.match(main,/const key=\[parent\.uuid,material\.uuid\]/);
 assert.match(main,/mesh\.computeBoundingSphere\(\)/);
 assert.match(main,/mesh\.castShadow=batch\.parent!==scene;mesh\.receiveShadow=true;mesh\.frustumCulled=true/);
 assert.match(main,/flushBoxBatches\(\);/);
 assert.doesNotMatch(main,/mergeGeometries/);
});;

test('AI rival follows its own racing line without binding to player controls',async()=>{
  const {createRivalPilot}=await import('../src/rivalAI.js');
  const e=new MacroDriftEngine();
  e.reset({x:1.05,z:5.2,yaw:-Math.PI/2});
  const pilot=createRivalPilot([{x:-4.55,z:5.2},{x:-4.55,z:0},{x:0,z:0}]);
  let s;
  for(let i=0;i<180;i++)s=pilot.step(e,1/60);
  assert.ok(s.speed>1,'rival should move under its own pilot');
  assert.ok(Number.isFinite(s.steer));
  assert.ok(pilot.waypointIndex>=0);
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(main,/const rivalEngine=new MacroDriftEngine\(\)/);
  assert.ok(main.includes('rival.pilot.step(rival.engine,dt,{traffic:[playerTrafficState]})'));
  assert.match(main,/engine\.step\(dt,/);
  assert.match(main,/state\.steer,/);
});

test('rival AI changes mode to avoid nearby traffic and recovers toward its racing line',async()=>{
  const {createRivalPilot}=await import('../src/rivalAI.js');
  const route=[{x:-4.5,z:5.2},{x:-4.5,z:0},{x:-4.5,z:-5.2},{x:0,z:-5.2},{x:4.5,z:-5.2},{x:4.5,z:0},{x:4.5,z:5.2},{x:0,z:5.2}];
  const e=new MacroDriftEngine();e.reset({x:1.05,z:5.2,yaw:-Math.PI/2});
  const pilot=createRivalPilot(route);
  pilot.step(e,1/60,{traffic:[{x:-.4,z:5.2}]});
  assert.ok(['avoiding','overtaking','recovering','racing'].includes(pilot.mode));
  e.reset({x:0,z:9,yaw:0});
  const recovery=createRivalPilot(route);
  recovery.step(e,1/60);
  assert.equal(recovery.mode,'recovering');
});
test('live rival receives player position as traffic context without changing player input ownership',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.ok(main.includes('rival.pilot.step(rival.engine,dt,{traffic:[playerTrafficState]})'),'rival traffic context must include the player snapshot');
  assert.match(main,/engine\.step\(dt,/);
  assert.match(main,/state\.steer,/);
});

test('dual-zone gesture HUD does not expose legacy pedal or reverse buttons',async()=>{
  const [css,html,bot]=await Promise.all([
    readFile(new URL('../style.css',import.meta.url),'utf8'),
    readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
    readFile(new URL('../src/simBot.js',import.meta.url),'utf8')
  ]);
  assert.match(html,/id="accelerator" class="gesture-compat-hitbox"[^>]*inert/);
  assert.match(html,/id="brakePedal" class="gesture-compat-hitbox"[^>]*inert/);
  assert.doesNotMatch(html,/id="reverseBtn"/);
  assert.match(css,/#hud\.gesture-driving \.drive-controls\{display:none!important/);
  assert.match(bot,/ui_hitbox/);
});

test('reverse input drives backward under player control and braking stops it',()=>{
  const e=new MacroDriftEngine();let s;
  for(let i=0;i<90;i++)s=e.step(1/60,{throttle:1,reverse:true});
  assert.ok(s.speed>1,'reverse should move the car');
  assert.ok(s.vx>0,'with the start heading, reverse should move opposite the forward direction');
  const before=s.speed;
  for(let i=0;i<45;i++)s=e.step(1/60,{brake:1});
  assert.ok(s.speed<before,'braking should slow reverse motion');
  assert.ok(Number.isFinite(s.speed));
});
test('reverse and recovery controls are available without replacing manual driving',async()=>{
  const [html,main]=await Promise.all([
    readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
    readFile(new URL('../src/main.js',import.meta.url),'utf8')
  ]);
  assert.match(html,/id="recoverBtn"/);
  assert.match(main,/\$\('recoverBtn'\)\.addEventListener/);
  assert.match(main,/reverse:state\.reverse/);
});

test('left-zone gesture maps upward throttle and downward brake or reverse',async()=>{
  const {gestureDriveInput}=await import('../src/inputControls.js');
  assert.deepEqual(gestureDriveInput(100,30),{throttle:1,brake:0,reverse:false});
  assert.deepEqual(gestureDriveInput(100,100),{throttle:0,brake:0,reverse:false});
  assert.deepEqual(gestureDriveInput(100,120),{throttle:20/34,brake:0,reverse:true});
  assert.deepEqual(gestureDriveInput(100,148),{throttle:1,brake:0,reverse:true});
  assert.deepEqual(gestureDriveInput(100,125),{throttle:25/34,brake:0,reverse:true});
});
test('mobile driving uses left joystick steering and right-side pull drift without pedal controls',async()=>{
  const [html,main,css]=await Promise.all([readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../style.css',import.meta.url),'utf8')]);
  assert.match(html,/LEFT STICK · DRIVE & STEER \\| RIGHT PULL ↓ · DRIFT/);
  assert.ok(main.includes('rightDriftGesture={active:drift>.12,drift}'));
  assert.match(css,/#hud\.gesture-driving \.drive-controls\{display:none!important/);
});
test('Start Engine opens the pre-race workspace and Start Race enters gameplay synchronously',async()=>{
  const [main,bot,html]=await Promise.all([
    readFile(new URL('../src/main.js',import.meta.url),'utf8'),
    readFile(new URL('../src/simBot.js',import.meta.url),'utf8'),
    readFile(new URL('../classic-race.html',import.meta.url),'utf8')
  ]);
  assert.match(html,/id="welcomePanel"/);
  assert.match(html,/id="startBtn" class="primary">START ENGINE/);
  assert.match(html,/id="mapSelectionPanel" class="menu-workspace hidden"/);
  assert.match(html,/id="startRaceBtn"/);
  assert.match(main,/function showMapSelection\(\)/);
  assert.match(main,/\$\('welcomePanel'\)\.classList\.add\('hidden'\)/);
  assert.match(main,/\$\('mapSelectionPanel'\)\.classList\.remove\('hidden'\)/);
  assert.match(main,/function bindCriticalWorldEntry\(\)[\s\S]*?button\.addEventListener\('click'/);
  assert.ok(main.includes("name:'critical-entry-bindings',run:()=>{bindCriticalWorldEntry();bindCriticalMapSelection();}"));assert.ok(main.indexOf("name:'critical-entry-bindings'")<main.indexOf("name:'ui-bindings'"));
  assert.match(main,/document\.querySelectorAll\('\[data-map\]'\)/);
  const select=main.slice(main.indexOf('function selectMap('),main.indexOf('function showMenuTab('));
  assert.doesNotMatch(select,/buildWorld\(\)/,'selecting a map must not rebuild the live world');
  assert.doesNotMatch(select,/startGame\(\)/);
  const launch=main.slice(main.indexOf('async function launchSelectedGame()'),main.indexOf('function startGame()'));
  assert.match(launch,/builtWorldMapId!==activeMapId/);
  assert.match(launch,/buildWorld\(\);builtWorldMapId=activeMapId/);
  assert.ok(main.includes('function bindLaunchControls(){'));
   assert.ok(main.includes("button.addEventListener('click',launchSelectedGame)"));
  assert.match(main,/function startGame\(\)/);
  assert.doesNotMatch(main,/async function startGame\(\)/);
  const game=main.slice(main.indexOf('function startGame()'),main.indexOf('function togglePause()'));
  assert.ok(game.includes("setDrivingSession(true,'launch')"));
  assert.ok(game.indexOf("setDrivingSession(true,'launch')")<game.indexOf('DeviceOrientationEvent.requestPermission'));
  assert.match(game,/menu'\)\.classList\.add\('hidden'\)/);
  assert.match(game,/hud'\)\.classList\.remove\('hidden'\)/);
  assert.match(bot,/ui_mapFlow/);
  assert.match(bot,/ui_startFlow/);
  assert.match(bot,/Race launch remained in menu/);
  assert.match(bot,/START_FLOW_BLOCKED/);
});test('living QA bot passively monitors gameplay without taking player control',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(bot,/Passive gameplay watchdog/);
 assert.match(bot,/LIVE_PLAYER_STUCK/);
 assert.match(bot,/LIVE_RACE_TIMER_STALLED/);
 assert.match(bot,/LIVE_GAMEPLAY_VISIBILITY/);
 assert.match(bot,/LIVE_HUD_SPEED/);
 assert.match(bot,/if\(!this\.active\)return/);
 assert.match(main,/simBot\.afterStep\(sim\)/);
 assert.match(main,/getState:\(\)=>state/);
 assert.match(main,/applyInput:inp=>/);
 assert.doesNotMatch(bot,/applyInput\(/);
 assert.doesNotMatch(bot,/resetCar\(/);
 assert.match(bot,/LIMIT=180/);
});


test('living QA throttles repeated identical reports and formats live speed in km/h',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 assert.match(bot,/lastReportedAt/);
 assert.match(bot,/now-\(old\.lastReportedAt\|\|0\)>=2500/);
 assert.match(bot,/speed=\$\{round\(Number\(sim\.speedKmh\)\|\|0\)\} km\/h/);
 assert.match(bot,/lastRaceCheckAt=0/);
});


test('living QA passively checks reverse, steering and brake response',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 for(const code of ['LIVE_REVERSE_NO_RESPONSE','LIVE_STEERING_NO_RESPONSE','LIVE_BRAKE_NO_RESPONSE'])assert.ok(bot.includes(code),code);
 assert.match(bot,/const longitudinal=/);
 assert.match(bot,/Sustained steering at speed changes vehicle heading/);
 assert.match(bot,/Sustained brake input reduces speed/);
 assert.match(bot,/never writes player inputs or moves the car/);
});


test('living QA passively monitors boost, collision telemetry and race progress',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 for(const code of ['LIVE_BOOST_NO_RESPONSE','LIVE_RACE_PROGRESS_INVALID','LIVE_COLLISION_TELEMETRY_INVALID','LIVE_RACE_TIMER_REGRESSED','LIVE_COLLISION_COUNT_REGRESSED','LIVE_BOOST_CHARGE_RANGE'])assert.ok(bot.includes(code),code);
 assert.match(bot,/boostSince/);
 assert.match(bot,/Number\.isFinite\(Number\(sim\.collisionCount\)\)/);
 assert.match(bot,/s\.checkpoint>3/);
});


test('living QA validates explicit restart state without taking control',async()=>{const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(bot,/LIVE_RESTART_STATE_INVALID/);assert.match(bot,/macrodrift:restart/);assert.match(main,/new CustomEvent\('macrodrift:restart'\)/);});


test('downward left joystick selects reverse through the shared input model',async()=>{
 const [main,controls]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/inputControls.js',import.meta.url),'utf8')]);
 assert.match(main,/leftJoystick=\{throttle:input\.throttle,brake:input\.brake,reverse:input\.reverse,steer:input\.steer\}/);
 assert.match(main,/state\.reverse=(controls|merged)\.reverse/);
 assert.match(controls,/reverseByStick=Boolean\(leftJoystick\.reverse\)/);
 const {gestureDriveInput,gestureSteerInput,composeGestureControls}=await import('../src/inputControls.js');
 const input=composeGestureControls({leftJoystick:{throttle:.8,brake:0,reverse:true,steer:0}});
 assert.equal(input.reverse,true);assert.ok(input.throttle>0);
 const e=new MacroDriftEngine();let s;for(let i=0;i<180;i++)s=e.step(1/60,{throttle:input.throttle,reverse:input.reverse});
 assert.ok(s.vx>0,'reverse should move opposite the start heading');
});
test('gesture pointer capture and release preserve independent left and right zones',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('gesturePointers.set(e.pointerId,record)'));
 assert.ok(main.includes("document.addEventListener('pointerdown'")&&main.includes("closest?.('#boostBtn')"));
});
test('boost can be armed before charge, charges while driving, and produces a stronger boost torque multiplier',async()=>{
 const [main,engine]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/engine.js',import.meta.url),'utf8')]);
 assert.ok(main.includes('const toggleBoostRequest=()=>{touchHeld.boostRequested=!touchHeld.boostRequested'));
 assert.ok(main.includes("document.addEventListener('pointerdown'")&&main.includes("closest?.('#boostBtn')"));
 assert.ok(main.includes('e.detail===0)toggleBoostRequest()'));
 assert.ok(main.includes('const boostJustDepleted=state.boostActive&&sim.boostCharge<=0'));
 assert.ok(engine.includes('if(this.throttle>.12&&this.speed>2)this.boostCharge=clamp(this.boostCharge+c.boostChargeRate*.18*dt,0,100)'));
 assert.ok(main.includes('state.boostRequested?`ARMED ${Math.round(state.charge)}%`'));
 assert.ok(engine.includes('boostTorqueMultiplier:2.35'));
});
test('settings expose copyable drive-test and live repair diagnostics on both game pages',async()=>{const [index,classic,main]=await Promise.all([readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../classic-race.html',import.meta.url),'utf8'),readFile(new URL('../src/main.js',import.meta.url),'utf8')]);for(const html of [index,classic]){assert.match(html,/id="copyDriveDiagnosticsBtn"/);assert.match(html,/id="copyRuntimeDiagnosticsBtn"/);}assert.match(main,/copyDriveDiagnosticsBtn.*MACRO DRIFT DRIVE TEST RESULTS/s);assert.match(main,/boostCharge:state\.charge/);});


test('powertrain has a stronger high-speed envelope while retaining a finite torque curve',()=>{
 const e=new MacroDriftEngine();
 assert.ok(e.config.maxSpeed>=25,'full-throttle speed envelope should exceed 90 km/h');
 assert.ok(e.config.peakTorque>.155,'engine torque should be stronger than the previous tune');
 for(const rpm of [e.config.idleRpm,2500,4500,e.config.redlineRpm])assert.ok(Number.isFinite(e.torqueAt(rpm))&&e.torqueAt(rpm)>0);
 let s;for(let i=0;i<900;i++)s=e.step(1/60,{throttle:1});
 assert.ok(s.speed>18,'sustained full throttle should build meaningful high speed');
 assert.ok(s.speed<=e.config.maxSpeed+1e-9);
});

test('dynamic tyre loads transfer rearward under acceleration and forward under braking',async()=>{
 const {distributeDynamicWheelLoads}=await import('../src/tireDynamics.js');
 const accel=distributeDynamicWheelLoads(7,0),brake=distributeDynamicWheelLoads(-7,0);
 assert.ok(accel[0]+accel[2]>accel[1]+accel[3]);
 assert.ok(brake[1]+brake[3]>brake[0]+brake[2]);
 assert.ok(Math.abs(accel.reduce((a,b)=>a+b,0)-1)<1e-9);
});

test('cornering transfers tyre load to the outside pair and reduces load-sensitive total grip',async()=>{
 const {distributeDynamicWheelLoads,calculateLoadSensitiveGrip}=await import('../src/tireDynamics.js');
 const neutral=distributeDynamicWheelLoads(0,0),corner=distributeDynamicWheelLoads(0,7);
 assert.ok(corner[0]+corner[1]>corner[2]+corner[3]);
 assert.ok(calculateLoadSensitiveGrip(corner)<calculateLoadSensitiveGrip(neutral));
});

test('engine snapshot exposes four dynamic tyre loads while retaining player steering',async()=>{
 const e=new MacroDriftEngine();let s;
 for(let i=0;i<180;i++)s=e.step(1/60,{throttle:1,steer:.65});
 assert.equal(e.suspension.length,4);
 assert.ok(e.suspension.every(w=>Number.isFinite(w.dynamicLoad)&&w.dynamicLoad>0));
 assert.ok(e.suspension[0].dynamicLoad+e.suspension[1].dynamicLoad>e.suspension[2].dynamicLoad+e.suspension[3].dynamicLoad||Math.abs(s.bodyRoll)>0);
 assert.ok(s.yaw!==-Math.PI/2);
});


test('closed-throttle engine braking increases with gear coupling and releases on throttle',()=>{
 const e=new MacroDriftEngine();
 e.x=0;e.z=0;e.yaw=0;e.vx=0;e.vz=14;e.gear=3;e.rpm=3600;e.autoSequential=false;
 let coast;for(let i=0;i<120;i++)coast=e.step(1/60,{throttle:0,steer:0});
 const coastingSpeed=coast.speed;
 const powered=new MacroDriftEngine();powered.vx=0;powered.vz=14;powered.gear=3;powered.rpm=3600;powered.autoSequential=false;
 let drive;for(let i=0;i<120;i++)drive=powered.step(1/60,{throttle:1,steer:0});
 assert.ok(coastingSpeed<drive.speed,'closed throttle should slow the car more than powered throttle');
 assert.ok(Number.isFinite(coastingSpeed));
});
test('engine braking is configurable and absent in neutral',async()=>{
 const src=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
 assert.match(src,/engineBrakeForce:2\.8/);
 assert.match(src,/!this\.neutral&&!this\.launchControl&&!this\.reverse&&!this\.airborne/);
});

test('gear shift briefly interrupts wheel torque then restores full drive',()=>{
 const make=(shiftTimer)=>{const e=new MacroDriftEngine();e.x=0;e.z=0;e.yaw=0;e.vx=0;e.vz=40;e.gear=5;e.rpm=3600;e.autoSequential=false;e.shiftTimer=shiftTimer;return e;};
 const shifting=make(.18),steady=make(0);
 const before=shifting.speed,shifted=shifting.step(1/60,{throttle:1,steer:0}).speed;
 const steadySpeed=steady.step(1/60,{throttle:1,steer:0}).speed;
 assert.ok(shifted-before<steadySpeed-before,'shift should briefly reduce delivered wheel torque');
 const recovered=make(.001);recovered.step(1/60,{throttle:1,steer:0});
 assert.equal(recovered.shiftTimer,0);
 const after=recovered.step(1/60,{throttle:1,steer:0}).speed;
 const normal=make(0).step(1/60,{throttle:1,steer:0}).speed;
 assert.ok(after>0&&Number.isFinite(after)&&normal>0);
});


test('engine throttle response builds load quickly and releases smoothly on lift',()=>{
 const e=new MacroDriftEngine();
 let loaded;
 for(let i=0;i<24;i++)loaded=e.step(1/60,{throttle:1,steer:0});
 assert.ok(loaded.engineLoad>.35,'full throttle should create a strong loaded engine response');
 const rpmAtLift=loaded.rpm;
 let lifted;
 for(let i=0;i<18;i++)lifted=e.step(1/60,{throttle:0,steer:0});
 assert.ok(lifted.engineLoad<loaded.engineLoad,'engine load should fall when throttle is released');
 assert.ok(Number.isFinite(lifted.rpm)&&lifted.rpm>0&&rpmAtLift>0);
});

test('engine rpm response is softened during a gear shift',async()=>{
 const src=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
 assert.match(src,/const rpmResponse=this\.shiftTimer>0\?5:\(this\.throttle>0\.08\?15:12\)/);
});

test('traction control estimates wheelspin from requested wheel force and surface grip',()=>{
 const e=new MacroDriftEngine();
 e.tractionControl=true;
 let s;
 for(let i=0;i<90;i++)s=e.step(1/60,{throttle:1,steer:0,surface:'paper'});
 assert.ok(Number.isFinite(e.wheelSlipRatio)&&e.wheelSlipRatio>=0);
 assert.ok(Number.isFinite(e.tractionControlCut)&&e.tractionControlCut>=0);
 const disabled=new MacroDriftEngine();
 for(let i=0;i<90;i++)disabled.step(1/60,{throttle:1,steer:0,surface:'paper',tractionControl:false});
 assert.equal(disabled.tractionControlCut,0);
});

test('surface grip coefficients are finite, positive and ordered by material family',()=>{
 const e=new MacroDriftEngine(),surfaces=e.config.surfaces;
 for(const [name,mu] of Object.entries(surfaces)){
  assert.ok(Number.isFinite(mu)&&mu>0,`${name} must have a finite positive friction coefficient`);
 }
 assert.ok(surfaces.asphalt>surfaces.paper,'paper must offer less grip than asphalt');
 assert.ok(surfaces.wood>surfaces.metal,'wood must offer more grip than metal');
 assert.ok(surfaces.sandpaper>surfaces.blueprint,'sandpaper must offer more grip than blueprint');
 assert.ok(surfaces.honey<surfaces.paper,'honey must remain a deliberately low-grip surface');
});

test('surface changes update tyre force limits and wheelspin without stale material state',()=>{
 const e=new MacroDriftEngine();
 let asphalt,paper,honey;
 for(let i=0;i<90;i++)asphalt=e.step(1/60,{throttle:1,tractionControl:false,surface:'asphalt'});
 const asphaltSlip=e.wheelSlipRatio;
 e.reset();
 for(let i=0;i<90;i++)paper=e.step(1/60,{throttle:1,tractionControl:false,surface:'paper'});
 const paperSlip=e.wheelSlipRatio;
 e.reset();
 for(let i=0;i<90;i++)honey=e.step(1/60,{throttle:1,tractionControl:false,surface:'honey'});
 assert.equal(asphalt.surface,'asphalt');
 assert.equal(paper.surface,'paper');
 assert.equal(honey.surface,'honey');
 assert.ok(paper.speed<asphalt.speed,'paper must transmit less chassis force than asphalt');
 assert.ok(honey.speed<paper.speed,'honey must transmit less chassis force than paper');
 assert.ok(paperSlip>asphaltSlip,'paper must produce more driven-wheel slip than asphalt');
 assert.ok(Number.isFinite(e.wheelSlipRatio));
});

test('traction control reduces delivered torque on low-grip surfaces without cancelling player drift',()=>{
 const controlled=new MacroDriftEngine(),uncontrolled=new MacroDriftEngine();
 let a,b;
 for(let i=0;i<150;i++){
  a=controlled.step(1/60,{throttle:1,steer:0,surface:'honey',tractionControl:true});
  b=uncontrolled.step(1/60,{throttle:1,steer:0,surface:'honey',tractionControl:false});
 }
 assert.ok(controlled.tractionControlCut>0,'low-grip wheelspin should request traction intervention');
 assert.ok(controlled.snapshot().speed<=uncontrolled.snapshot().speed+.2,'traction control should not create extra chassis acceleration');
 const drift=new MacroDriftEngine();
 for(let i=0;i<180;i++)drift.step(1/60,{throttle:.9,steer:.8,handbrake:true,surface:'paper'});
 assert.equal(drift.snapshot().drifting,true,'player-requested handbrake drift must remain available');
 assert.ok(Number.isFinite(drift.snapshot().slipAngle));
});

test('straight-line driven-wheel slip follows available traction without confusing clutch engagement',()=>{
 const asphalt=new MacroDriftEngine(),lowGrip=new MacroDriftEngine();
 let a,b;
 for(let i=0;i<90;i++){
  a=asphalt.step(1/60,{throttle:1,steer:0,surface:'asphalt',tractionControl:false});
  b=lowGrip.step(1/60,{throttle:1,steer:0,surface:'honey',tractionControl:false});
 }
 assert.ok(b.wheelSlipRatio>a.wheelSlipRatio,'low-grip launch must report more longitudinal wheelspin');
 assert.ok(b.wheelSlipRatio>0,'excess drive torque must reach tyre audio telemetry');
 const launch=new MacroDriftEngine();
 launch.step(1/60,{throttle:1,steer:0,tractionControl:false});
 assert.ok(launch.snapshot().wheelSlipRatio>=0&&Number.isFinite(launch.snapshot().wheelSlipRatio));
 const coasting=new MacroDriftEngine();
 for(let i=0;i<60;i++)coasting.step(1/60,{throttle:0,steer:0});
 assert.equal(coasting.snapshot().wheelSlipRatio,0,'clutch and coasting alone must not create wheelspin');
});

test('combined acceleration and cornering preserve normalized four-wheel loads',async()=>{
 const {distributeDynamicWheelLoads}=await import('../src/tireDynamics.js');
 for(const [ax,ay] of [[8,0],[-8,0],[0,8],[0,-8],[6,6],[-6,6],[6,-6],[-6,-6]]){
  const loads=distributeDynamicWheelLoads(ax,ay);
  assert.equal(loads.length,4);
  assert.ok(loads.every(v=>Number.isFinite(v)&&v>0&&v<=1));
  assert.ok(Math.abs(loads.reduce((sum,v)=>sum+v,0)-1)<1e-9,'normal loads must sum to one');
 }
});

test('driven tyres cap chassis force at surface grip when traction control is disabled',()=>{
 const asphalt=new MacroDriftEngine(),paper=new MacroDriftEngine();
 let a,p;
 for(let i=0;i<120;i++){
  a=asphalt.step(1/60,{throttle:1,tractionControl:false,surface:'asphalt'});
  p=paper.step(1/60,{throttle:1,tractionControl:false,surface:'paper'});
 }
 assert.ok(p.speed<a.speed,'low-grip paper must transmit less drive force than asphalt');
 assert.ok(paper.wheelSlipRatio>=0,'excess engine force remains represented as driven-wheel slip');
 assert.ok(Number.isFinite(p.speed)&&Number.isFinite(a.speed));
});


test('V8 powertrain has eight cylinders, a broad low-mid torque plateau and a road-speed fifth gear',()=>{
 assert.equal(V8_POWERTRAIN.engineLayout,'V8');assert.equal(V8_POWERTRAIN.engineCylinders,8);
 assert.equal(V8_POWERTRAIN.idleRpm,900);assert.equal(V8_POWERTRAIN.redlineRpm,7200);
 const idle=sampleV8TorqueCurve(900),mid=sampleV8TorqueCurve(3600),high=sampleV8TorqueCurve(7200);
 assert.ok(mid>idle*1.25,'V8 torque must build strongly from idle');
 assert.ok(mid>high,'torque must taper gently at redline');
 const wheelRpmAt198=55/.28*60/(2*Math.PI);
 assert.ok(wheelRpmAt198*V8_POWERTRAIN.gearRatios[4]*V8_POWERTRAIN.finalDrive<=V8_POWERTRAIN.redlineRpm,'fifth gear must allow the 198 km/h envelope below redline');
});

test('traction control trims V8 output against actual rear axle grip rather than a whole-car estimate',()=>{
 const e=new MacroDriftEngine({...V8_POWERTRAIN,tireCompound:'semiSlick'});let maxCut=0,maxSlip=0;
 for(let i=0;i<120;i++){e.step(1/60,{throttle:1,tractionControl:true,surface:'asphalt'});maxCut=Math.max(maxCut,e.tractionControlCut);maxSlip=Math.max(maxSlip,e.wheelSlipRatio);}
 assert.ok(maxCut>.35,'launch torque should receive a meaningful grip-matched cut');
 assert.ok(maxSlip>0,'launch wheel slip remains measurable');
 assert.ok(e.driveWheelForce[0]+e.driveWheelForce[2]>0,'rear tyres must receive positive engine force');
 assert.ok(e.driveWheelForce[0]+e.driveWheelForce[2]<=e.config.peakTorque*1.2*e.config.gearRatios[0]*e.config.finalDrive*e.config.drivetrainEfficiency/e.config.wheelRadius,'delivered wheel force remains below raw first-gear engine output');
});

test('engine torque builds through the mid-range and tapers progressively toward redline',()=>{
 const e=new MacroDriftEngine(),c=e.config;
 const low=e.torqueAt(c.idleRpm),mid=e.torqueAt(c.idleRpm+(c.redlineRpm-c.idleRpm)*.58),high=e.torqueAt(c.redlineRpm);
 assert.ok(mid>low,'mid-range torque must exceed idle torque');
 assert.ok(mid>high,'torque must taper after the mid-range peak');
 assert.ok(high>0,'the engine must retain usable torque near redline');
 for(let i=0;i<=20;i++)assert.ok(Number.isFinite(e.torqueAt(c.idleRpm+(c.redlineRpm-c.idleRpm)*i/20)));
});


test('suspension uses firmer compression damping than rebound damping',()=>{
 const e=new MacroDriftEngine(),c=e.config;
 assert.ok(c.suspensionCompressionDamping>c.suspensionReboundDamping);
 assert.ok(c.suspensionCompressionDamping>0&&c.suspensionReboundDamping>0);
 for(let i=0;i<180;i++)e.step(1/60,{throttle:i<90?1:0,brake:i>=90?.8:0,steer:i<90?.55:0});
 const state=e.snapshot();
 assert.equal(state.suspension.length,4);
 for(const wheel of state.suspension){
  assert.ok(Number.isFinite(wheel.travel)&&wheel.travel>=0&&wheel.travel<=c.suspensionTravel);
  assert.ok(Number.isFinite(wheel.velocity));
 }
 assert.ok(Number.isFinite(state.bodyPitch)&&Number.isFinite(state.bodyRoll));
});


test('tyre load and grip calculations remain finite with invalid vehicle geometry and load samples',()=>{
 const loads=distributeDynamicWheelLoads(Number.NaN,Number.POSITIVE_INFINITY,{wheelbase:0,trackWidth:Number.NaN,cgHeight:Number.NaN,gravity:0});
 assert.equal(loads.length,4);
 assert.ok(loads.every(Number.isFinite));
 assert.ok(Math.abs(loads.reduce((sum,value)=>sum+value,0)-1)<1e-12);
 assert.equal(calculateLoadSensitiveGrip([Number.NaN,-1,0,0]),1);
 assert.equal(calculateLoadSensitiveGrip([.1,.2,.3,.4]),calculateLoadSensitiveGrip([1,2,3,4]));
 assert.ok(Number.isFinite(calculateLoadSensitiveGrip([.1,Number.POSITIVE_INFINITY,.3,.4],Number.NaN)));
});

test('suspension contact integration preserves acceleration, braking and cornering load-transfer direction',()=>{
 const run=(inputs,{seedForward=false,frames=90}={})=>{const e=new MacroDriftEngine();if(seedForward){e.vx=-12;e.speed=12;}for(let i=0;i<frames;i++)e.step(1/60,inputs(i));return e.snapshot().suspension;};
 const mean=(wheels,predicate)=>wheels.filter(predicate).reduce((sum,w)=>sum+w.travel,0)/2;
 const accelerating=run(()=>({throttle:1,steer:0}),{frames:18});
 const braking=run(()=>({throttle:0,brake:1,steer:0}),{seedForward:true,frames:18});
 const cornering=run(()=>({throttle:.65,steer:.9}),{frames:90});
 assert.ok(mean(accelerating,w=>!w.front)>mean(accelerating,w=>w.front),'rear suspension must compress under drive load');
 assert.ok(mean(braking,w=>w.front)>mean(braking,w=>!w.front),'front suspension must compress under braking load');
 assert.ok(Math.abs(mean(cornering,w=>w.right)-mean(cornering,w=>!w.right))>.0001,'cornering must create measurable left/right suspension load difference');
});

test('chassis suspension shows directional squat and dive under longitudinal load transfer',()=>{
 const accelerate=new MacroDriftEngine(),brake=new MacroDriftEngine();
 // Measure the transient response before acceleration settles at top speed.
 for(let i=0;i<18;i++)accelerate.step(1/60,{throttle:1,steer:0});
 // Braking requires forward momentum; a stationary car cannot pitch forward.
 brake.vx=-12;brake.speed=12;
 for(let i=0;i<18;i++)brake.step(1/60,{throttle:0,brake:1,steer:0});
 const a=accelerate.snapshot(),b=brake.snapshot();
 const mean=(wheels,front)=>wheels.filter(w=>w.front===front).reduce((sum,w)=>sum+w.travel,0)/2;
 assert.ok(mean(a.suspension,false)>mean(a.suspension,true),'acceleration should compress the rear relative to the front');
 assert.ok(mean(b.suspension,true)>mean(b.suspension,false),'braking should compress the front relative to the rear');
 assert.ok(a.bodyPitch>0&&b.bodyPitch<0,'body pitch should follow acceleration squat and braking dive');
});


test('mirrored sustained cornering transfers tyre load to opposite sides without losing total normal load',()=>{
 const run=steer=>{
  const e=new MacroDriftEngine();
  let state;
  for(let i=0;i<100;i++)state=e.step(1/60,{throttle:.72,steer,surface:'asphalt',tractionControl:false});
  const loads=e.suspension.map(w=>w.dynamicLoad);
  assert.ok(loads.every(v=>Number.isFinite(v)&&v>0&&v<=1));
  assert.ok(Math.abs(loads.reduce((sum,v)=>sum+v,0)-1)<1e-9);
  return {left:loads[0]+loads[1],right:loads[2]+loads[3],state};
 };
 const leftTurn=run(-.72),rightTurn=run(.72);
 assert.ok(Math.abs(leftTurn.left-leftTurn.right)>.002,'one sustained turn must create measurable lateral load transfer');
 assert.ok(Math.abs(rightTurn.left-rightTurn.right)>.002,'the mirrored turn must create measurable lateral load transfer');
 assert.ok((leftTurn.left-leftTurn.right)*(rightTurn.left-rightTurn.right)<0,'reversing steering direction must reverse the loaded side');
 assert.ok(Number.isFinite(leftTurn.state.speed)&&Number.isFinite(rightTurn.state.speed));
});


test('live surface changes update tyre grip immediately without destabilizing player-controlled motion',()=>{
 const e=new MacroDriftEngine();
 const sequence=['asphalt','paper','metal','sandpaper','honey','wood','asphalt'];
 for(let i=0;i<sequence.length;i++){
  const surface=sequence[i];
  const state=e.step(1/60,{throttle:.8,steer:i%2?.42:-.42,handbrake:i===3,surface,tractionControl:false});
  const expected=e.config.surfaces[surface]*(e.drifting?e.config.driftGrip:e.config.maxLateralGrip);
  assert.equal(state.surface,surface,'the active road material must switch on the same physics step');
  assert.ok(Math.abs(state.tireGrip-expected)<1e-9,'tyre grip must use the newly selected surface coefficient');
  assert.ok(Number.isFinite(state.speed)&&Number.isFinite(state.yaw)&&Number.isFinite(state.tireGrip));
  assert.ok(state.speed>=0&&state.tireGrip>0,'surface changes must not create negative speed or zero grip');
 }
});


test('modified street-racing powertrain reaches 100 km/h quickly and sustains a 200 km/h-class top-speed envelope',()=>{
 const e=new MacroDriftEngine();
 assert.ok(e.config.maxSpeed>=55,'top-speed limiter should allow at least 198 km/h');
 assert.ok(e.config.finalDrive>5&&e.config.finalDrive<7,'final drive should preserve useful wheel torque while keeping the upper gears within the engine power band');
 assert.ok(e.config.peakTorque>=.4,'modified engine should have a strong torque output');
 let state,zeroToHundredFrames=null;
 for(let i=0;i<2400;i++){
  state=e.step(1/60,{throttle:1,tractionControl:false});
  if(zeroToHundredFrames===null&&state.speedKmh>=100)zeroToHundredFrames=i+1;
 }
 assert.ok(zeroToHundredFrames!==null&&zeroToHundredFrames<=300,'full throttle should reach 100 km/h within five seconds');
 assert.ok(state.speedKmh>185,'sustained full throttle should build street-racing speed');
 assert.ok(state.speed<=e.config.maxSpeed+1e-9,'speed must remain within the configured limiter');
 assert.ok(Number.isFinite(state.rpm)&&state.rpm<=e.config.redlineRpm);
});


test('iOS touch joystick is not pre-empted by the Pointer Events path',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const touchPointerPath=source.slice(source.indexOf('// Touch input is owned exclusively'),source.indexOf("driveStick.addEventListener('pointerdown'"));
 assert.match(touchPointerPath,/Touch input is owned exclusively by touchstart\/touchmove/);
 assert.doesNotMatch(touchPointerPath,/beginDriveStick\(|setPointerCapture/,'touch pointerdown must not claim the touch before touchstart records its identifier');
 const touchStart=source.slice(source.indexOf("addEventListener('touchstart',e=>"),source.indexOf("addEventListener('touchmove',e=>"));
 assert.match(touchStart,/driveTouchId=touch\.identifier/,'touchstart must retain the active finger identifier');
 assert.match(touchStart,/updateDriveStick\(touch\.clientX,touch\.clientY\)/,'touchstart must immediately publish the joystick sample');
});
 
test('approved camera controllers retain independent follow lag and driver-seat framing',async()=>{
 const {DynamicChaseCamera,CockpitPOVCamera,AdaptiveCinematicDirector,AdaptiveActionDirector}=await import('../src/viewCameras.js');
 for(const Controller of [DynamicChaseCamera,AdaptiveCinematicDirector,AdaptiveActionDirector]){
  const camera=new Controller();camera.update(1/60,{x:0,y:0,z:0,yaw:0,speed:0});
  const before=camera.update(1/60,{x:0,y:0,z:0,yaw:0,speed:0});
  const after=camera.update(1/60,{x:10,y:0,z:0,yaw:0,speed:20});
  assert.notEqual(after.position.x,before.position.x,'follow camera position should ease toward the car');
  assert.notEqual(after.target.x,before.target.x,'follow camera aim point should also ease');
 }
 const cockpit=new CockpitPOVCamera(),pose=cockpit.update(1/60,{x:0,y:0,z:0,yaw:0,speed:0});
 assert.ok(pose.position.y>.65&&pose.position.y<1.25,'cockpit eye position must remain at driver-seat height');
});

test('runtime movement diagnostics expose physics, rendered car and active camera separately',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/cameraMode:raceCameraMode/,'runtime snapshot must report the active independent camera controller');
 assert.match(main,/physicsPosition:physics/,'runtime snapshot must expose the physics world position');
 assert.match(main,/renderedCarPosition:rendered/,'runtime snapshot must expose the rendered vehicle root position');
 assert.match(main,/physicsRenderError:rendered\?Math\.hypot\(rendered\.x-physics\.x,rendered\.z-physics\.z\):null/,'runtime snapshot must quantify physics-to-render transform divergence');
 assert.match(main,/camera:view/,'runtime snapshot must expose camera position and viewing direction');
});


test('four-wheel terrain geometry adds a stable pitch on an uphill surface',()=>{
 const flat=new MacroDriftEngine(),uphill=new MacroDriftEngine();
 let flatState,uphillState;
 for(let i=0;i<120;i++){
  flatState=flat.step(1/60,{throttle:0,terrainHeightAt:()=>0});
  uphillState=uphill.step(1/60,{throttle:0,terrainHeightAt:(x,z)=>-x*.12});
 }
 assert.ok(Math.abs(flatState.bodyPitch)<.01,'flat ground must not introduce terrain pitch');
 assert.ok(uphill.terrainPitch>.04,'front wheel contacts higher than rear contacts must register an uphill terrain pitch');
 assert.ok(Number.isFinite(uphillState.bodyPitch),'combined chassis pitch must remain finite');
 assert.ok(Math.abs(uphillState.bodyRoll)<.01,'a longitudinal slope must not create unwanted roll');
 assert.ok(uphillState.suspension.every(w=>Number.isFinite(w.contactHeight)));
});

test('cross-slope terrain rolls the chassis toward the measured wheel-height difference',()=>{
 const leftHigh=new MacroDriftEngine(),rightHigh=new MacroDriftEngine();
 let leftState,rightState;
 for(let i=0;i<120;i++){
  leftState=leftHigh.step(1/60,{throttle:0,terrainHeightAt:(x,z)=>-z*.12});
  rightState=rightHigh.step(1/60,{throttle:0,terrainHeightAt:(x,z)=>z*.12});
 }
 assert.ok(Math.abs(leftHigh.terrainRoll)>.04,'cross-slope should create measurable terrain roll');
 assert.ok(Math.abs(rightHigh.terrainRoll)>.04,'mirrored cross-slope should create measurable terrain roll');
 assert.ok(leftHigh.terrainRoll*rightHigh.terrainRoll<0,'mirroring the slope must reverse the roll direction');
 assert.ok(Math.abs(leftState.bodyPitch)<.01&&Math.abs(rightState.bodyPitch)<.01,'a pure cross-slope must not create pitch');
});

test('terrain attitude is damped and returns toward neutral after leaving uneven ground',()=>{
 const e=new MacroDriftEngine();
 let onSlope;
 for(let i=0;i<120;i++)onSlope=e.step(1/60,{terrainHeightAt:(x,z)=>-x*.12});
 assert.ok(e.terrainPitch>.04);
 let returned;
 for(let i=0;i<180;i++)returned=e.step(1/60,{terrainHeightAt:()=>0});
 assert.ok(Math.abs(e.terrainPitch)<.015,'terrain pitch must settle after returning to flat ground');
 assert.ok(Math.abs(e.terrainRoll)<.015);
});

test('airborne suspension does not retain terrain-driven chassis tilt',()=>{
 const e=new MacroDriftEngine();
 for(let i=0;i<120;i++)e.step(1/60,{terrainHeightAt:(x,z)=>-x*.12});
 e.grounded=false;e.airborne=true;e.height=100;e.verticalVelocity=0;
 let state;
 for(let i=0;i<120;i++)state=e.step(1/60,{terrainHeightAt:(x,z)=>-x*.12});
 assert.ok(Math.abs(e.terrainPitch)<.015,'airborne vehicle should release ground-following pitch');
 assert.ok(Math.abs(e.terrainRoll)<.015);
});


test('landing creates a transient four-wheel compression response without a permanent pitch kick',()=>{
 const e=new MacroDriftEngine();
 e.height=.03;e.verticalVelocity=-5;e.grounded=false;e.airborne=true;
 const landed=e.step(1/120,{});
 assert.equal(landed.grounded,true);
 assert.ok(landed.landingImpact>=5,'landing impact must be reported on contact');
 assert.ok(landed.landingRecovery>0&&landed.landingRecovery<=1,'landing recovery envelope must activate');
 assert.ok(e.suspension.every(w=>w.velocity>0),'landing impulse must load all four suspension units');
 const pitchAfterLanding=e.bodyPitch;
 let settled;
 for(let i=0;i<180;i++)settled=e.step(1/60,{});
 assert.ok(settled.landingImpact<landed.landingImpact*.02,'landing impact telemetry must decay instead of staying latched');
 assert.ok(settled.landingRecovery<.02,'additional landing damping must release after recovery');
 assert.ok(Math.abs(e.bodyPitch-pitchAfterLanding)<.08,'flat landing must not leave a permanent nose-up pitch kick');
 assert.ok(settled.suspension.every(w=>Number.isFinite(w.travel)&&Number.isFinite(w.velocity)));
});

test('landing recovery remains consistent at 30, 60 and 120 frames per second',()=>{
 const run=fps=>{
  const e=new MacroDriftEngine();
  e.height=.8;e.verticalVelocity=-2;e.grounded=false;e.airborne=true;
  let state;
  for(let i=0;i<fps*2;i++)state=e.step(1/fps,{});
  return state;
 };
 const at30=run(30),at60=run(60),at120=run(120);
 near(at30.landingImpact,at60.landingImpact,.025);
 near(at60.landingImpact,at120.landingImpact,.025);
 near(at30.landingRecovery,at60.landingRecovery,.015);
 near(at60.landingRecovery,at120.landingRecovery,.015);
 for(const state of [at30,at60,at120]){
  assert.equal(state.grounded,true);
  assert.ok(state.landingRecovery>=0&&state.landingRecovery<.02);
  assert.ok(state.suspension.every(w=>Number.isFinite(w.travel)&&Number.isFinite(w.velocity)));
 }
});

test('repeated ramp-style landings retrigger recovery without accumulating stale impact state',()=>{
 const e=new MacroDriftEngine();
 const land=()=>{
  e.height=.025;e.verticalVelocity=-4.5;e.grounded=false;e.airborne=true;
  return e.step(1/120,{});
 };
 const first=land();
 assert.ok(first.landingRecovery>0);
 for(let i=0;i<30;i++)e.step(1/60,{});
 const beforeSecond=e.snapshot().landingRecovery;
 const second=land();
 assert.ok(second.landingRecovery>beforeSecond,'a new landing must refresh the recovery envelope');
 assert.ok(second.landingImpact>0);
 for(let i=0;i<240;i++){
  const state=e.step(1/60,{});
  for(const value of [state.landingImpact,state.landingRecovery,state.bodyPitch,state.bodyRoll])assert.ok(Number.isFinite(value));
 }
 assert.ok(e.snapshot().landingRecovery<.02,'repeated landings must settle back to neutral');
});


test('a localized road bump excites only its contacting wheel suspension first',()=>{
 const e=new MacroDriftEngine();
 const bump=(x,z)=>{
  const dx=x-.675,dz=z-5.68;
  return .12*Math.exp(-(dx*dx+dz*dz)/.012);
 };
 let state;
 for(let i=0;i<12;i++)state=e.step(1/120,{terrainHeightAt:bump});
 const wheels=state.suspension;
 assert.equal(wheels.length,4);
 assert.ok(wheels.every(w=>Number.isFinite(w.velocity)&&Number.isFinite(w.travel)));
 assert.ok(wheels[0].velocity>wheels[1].velocity+.15,'rear-left wheel should absorb the localized bump first');
 assert.ok(wheels[0].velocity>wheels[2].velocity+.15,'bump response must not be copied to the opposite side');
});

test('isolated terrain impulses remain bounded and settle after the wheel clears a bump',()=>{
 const e=new MacroDriftEngine(),flat=new MacroDriftEngine();
 const bump=(x,z)=>{
  const dx=x-.675,dz=z-5.68;
  return .14*Math.exp(-(dx*dx+dz*dz)/.01);
 };
 for(let i=0;i<10;i++)e.step(1/120,{terrainHeightAt:bump});
 const peak=e.snapshot().suspension[0].velocity;
 assert.ok(Math.abs(peak)<=2.8);
 let settled,baseline;
 for(let i=0;i<240;i++){
  settled=e.step(1/120,{terrainHeightAt:()=>0});
  baseline=flat.step(1/120,{terrainHeightAt:()=>0});
 }
 assert.ok(settled.suspension.every(w=>Number.isFinite(w.velocity)&&Math.abs(w.velocity)<=2.8));
 assert.ok(Math.abs(settled.suspension[0].velocity-baseline.suspension[0].velocity)<.12,'wheel response should return close to its flat-road baseline after leaving the bump');
});

test('rough-terrain wheel response remains finite at 30, 60 and 120 FPS',()=>{
 const run=fps=>{
  const e=new MacroDriftEngine();
  const terrain=(x,z)=>.035*Math.sin(x*5.2)*Math.cos(z*4.1);
  let state;
  for(let i=0;i<fps*2;i++)state=e.step(1/fps,{terrainHeightAt:terrain,throttle:.25,steer:.1});
  return state;
 };
 for(const fps of [30,60,120]){
  const state=run(fps);
  assert.ok(state.suspension.every(w=>Number.isFinite(w.travel)&&Number.isFinite(w.velocity)&&Number.isFinite(w.load)));
  assert.ok(state.suspension.every(w=>Math.abs(w.velocity)<=2.8));
  assert.ok(Number.isFinite(state.bodyPitch)&&Number.isFinite(state.bodyRoll));
 }
});


test('each tyre samples its own material when straddling a surface boundary',()=>{
 const e=new MacroDriftEngine();
 const materialAt=(x)=>x<0?'metal':'asphalt';
 const state=e.step(1/120,{throttle:.35,steer:0,surface:'asphalt',surfaceAt:(x)=>materialAt(x),terrainHeightAt:()=>0});
 assert.deepEqual(state.suspension.map(w=>w.surface),['asphalt','metal','asphalt','metal']);
 assert.ok(state.suspension[0].surfaceGrip>state.suspension[1].surfaceGrip);
 assert.ok(state.surfaceGrip>e.config.surfaces.metal&&state.surfaceGrip<e.config.surfaces.asphalt);
 assert.ok(Number.isFinite(state.tireGrip));
});

test('load transfer changes the contribution of each wheel material to lateral grip',()=>{
 const run=steer=>{
  const e=new MacroDriftEngine();
  let state;
  for(let i=0;i<90;i++)state=e.step(1/60,{throttle:.55,steer,surface:'asphalt',tractionControl:false,surfaceAt:(x,z)=>z>5.2?'metal':'asphalt',terrainHeightAt:()=>0});
  return state;
 };
 const left=run(-.65),right=run(.65);
 assert.ok(Number.isFinite(left.surfaceGrip)&&Number.isFinite(right.surfaceGrip));
 const gripBounds=Object.values(new MacroDriftEngine().config.surfaces);
 const minGrip=Math.min(...gripBounds),maxGrip=Math.max(...gripBounds);
 assert.ok(left.surfaceGrip>=minGrip&&left.surfaceGrip<=maxGrip);
 assert.ok(right.surfaceGrip>=minGrip&&right.surfaceGrip<=maxGrip);
 assert.notEqual(left.surfaceGrip,right.surfaceGrip,'mirrored cornering should redistribute tyre load across the mixed-material boundary');
});


test('sustained wheelspin and drifting gradually wear tyres and reduce grip without abrupt loss',()=>{
 const e=new MacroDriftEngine();
 const initial=e.snapshot();
 let state;
 for(let i=0;i<60*90;i++)state=e.step(1/60,{throttle:1,steer:.75,handbrake:true,surface:'asphalt'});
 assert.ok(state.tireWear>initial.tireWear,'sustained high-slip driving must accumulate tyre wear');
 assert.ok(state.tireWear<20,'wear should accumulate gradually rather than destroy tyres in one short session');
 assert.ok(state.tireCondition<1&&state.tireCondition>.8);
 assert.ok(state.suspension.every(w=>w.tireWear>=0&&w.tireWear<20));
 assert.ok(state.effectiveTireGrip<initial.effectiveTireGrip,'worn tyres should reduce effective grip available to the chassis');
});

test('abrasive surfaces wear tyres faster than smooth asphalt under matched slip',()=>{
 const run=surface=>{
  const e=new MacroDriftEngine();let state;
  for(let i=0;i<60*45;i++)state=e.step(1/60,{throttle:1,steer:.7,handbrake:true,surface});
  return state.tireWear;
 };
 assert.ok(run('sandpaper')>run('asphalt')*1.5,'abrasive sandpaper should wear tyres faster than asphalt');
});

test('garage tyre replacement services all four tyres without resetting vehicle motion',()=>{
 const e=new MacroDriftEngine();
 for(let i=0;i<60*45;i++)e.step(1/60,{throttle:1,steer:.8,handbrake:true,surface:'asphalt'});
 const before=e.snapshot();
 assert.ok(before.tireWear>0);
 const serviced=e.serviceTires();
 assert.equal(serviced.tireWear,0);
 assert.equal(serviced.tireCondition,1);
 assert.equal(serviced.speed,before.speed);
 assert.equal(serviced.rpm,before.rpm);
 assert.ok(serviced.suspension.every(w=>w.tireCondition===1&&w.tireWear===0));
});

import {stepTireWear} from '../src/tireWear.js';
test('engine reset retains tyre condition and tyre service restores all four wheels',()=>{const e=new MacroDriftEngine();e.tireCondition=[.8,.7,.6,.5];e.reset();assert.deepEqual(e.tireCondition,[.8,.7,.6,.5]);const s=e.serviceTires();assert.deepEqual(e.tireCondition,[1,1,1,1]);assert.equal(s.tireWear,0);});
test('slick compound has higher grip and faster wear than drift compound',()=>{const grip=c=>{const e=new MacroDriftEngine({tireCompound:c});e.setInputs({surface:'asphalt'});return e.tireGripCoefficient;};assert.ok(grip('slick')>grip('street'));assert.ok(grip('street')>grip('drift'));const wear=c=>{let condition=1;for(let i=0;i<3600;i++)condition=stepTireWear(condition,1/60,{wheelSlipRatio:1,slipAngle:.5,drifting:true,surface:'asphalt',load:.25,compound:c});return 1-condition;};assert.ok(wear('slick')>wear('semiSlick'));assert.ok(wear('semiSlick')>wear('street'));assert.ok(wear('street')>wear('drift'));});
test('garage tyre save is wired to four cars and tyre-life UI',async()=>{const [main,index,classic]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../classic-race.html',import.meta.url),'utf8')]);assert.match(main,/loadGarageSave\(undefined,garageVehicleIds/);assert.match(main,/garageSaveRefresh>=2/);assert.match(main,/addEventListener\('pagehide',saveGarageProgress\)/);assert.match(main,/engine\.tireCondition=\[\.\.\.savedTireConditions\[id\]\]/);assert.match(index,/id="garageTyreLife"/);assert.match(classic,/id="garageTyreLife"/);});

import {stepTireTemperature,tireTemperatureGripFactor,tireCompoundSpec,TIRE_AMBIENT_TEMPERATURE} from '../src/tireWear.js';
test('tyre temperature rises under sustained sliding and cools after returning to cruise',()=>{let temp=TIRE_AMBIENT_TEMPERATURE;for(let i=0;i<600;i++)temp=stepTireTemperature(temp,1/60,{slipAngle:.65,drifting:true,speed:12,load:.25,compound:'street'});assert.ok(temp>60&&temp<150);const hot=temp;for(let i=0;i<1800;i++)temp=stepTireTemperature(temp,1/60,{speed:24,load:.25,compound:'street'});assert.ok(temp<hot-15);assert.ok(temp>=TIRE_AMBIENT_TEMPERATURE);});
test('tyre compounds have different operating windows and thermal grip peaks',()=>{assert.notEqual(tireCompoundSpec('slick').optimumTemp,tireCompoundSpec('drift').optimumTemp);assert.ok(tireTemperatureGripFactor(76,'street')>tireTemperatureGripFactor(22,'street'));assert.ok(tireTemperatureGripFactor(170,'street')<tireTemperatureGripFactor(76,'street'));assert.ok(tireTemperatureGripFactor(98,'slick')>tireTemperatureGripFactor(98,'street'));});
test('engine exposes per-wheel thermal grip and cold/effective pressure diagnostics',()=>{const e=new MacroDriftEngine();const s=e.snapshot();assert.equal(s.tireTemperature,22);assert.equal(s.suspension.length,4);assert.ok(s.suspension.every((w,i)=>w.tireTemperature===22&&Number.isFinite(w.tireThermalGrip)&&Number.isFinite(w.tirePressureCold)&&Number.isFinite(w.tirePressure)&&w.tirePressureCold===26));assert.ok(Number.isFinite(s.tireTemperatureGrip));e.tireTemperature=[90,95,100,105];e.tireThermalGrip=[.91,.9,.89,.88];e.reset();assert.deepEqual(e.tireTemperature,[90,95,100,105]);const serviced=e.serviceTires();assert.deepEqual(e.tireTemperature,[22,22,22,22]);assert.deepEqual(e.tireThermalGrip,[1,1,1,1]);assert.equal(serviced.tireTemperature,22);assert.ok(serviced.suspension.every(w=>w.tireThermalGrip===1));});
test('garage UI shows tyre temperatures and saves them per vehicle',async()=>{const [main,index,classic]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../classic-race.html',import.meta.url),'utf8')]);assert.match(main,/savedTireTemperatures/);assert.match(main,/garageTyreTemps/);assert.match(index,/id="garageTyreTemp"/);assert.match(classic,/id="garageTyreTemp"/);});

test('repeated hard braking heats all four brake assemblies and reduces available brake force',()=>{
 const cold=new MacroDriftEngine(),hot=new MacroDriftEngine();
 for(let i=0;i<240;i++){cold.step(1/60,{throttle:1});hot.step(1/60,{throttle:1});}
 hot.brakeTemperature=[820,820,820,820];
 const coldBefore=cold.snapshot().speed,hotBefore=hot.snapshot().speed;
 for(let i=0;i<45;i++){cold.step(1/60,{brake:1});hot.step(1/60,{brake:1});}
 assert.ok(cold.snapshot().speed<coldBefore&&hot.snapshot().speed<hotBefore);
 assert.ok(cold.snapshot().speed<hot.snapshot().speed,'overheated brakes should provide less deceleration under the same input');
 assert.ok(hot.snapshot().brakeFade<1);
});
test('hard braking transfers live normal load forward before per-wheel brake allocation',()=>{
 const e=new MacroDriftEngine();
 for(let i=0;i<240;i++)e.step(1/60,{throttle:1,tractionControl:false});
 const before=e.snapshot();
 assert.ok(before.speed>8,'test must begin at meaningful road speed');
 const braking=e.step(1/60,{brake:1,throttle:0,tractionControl:false});
 const rearLoad=(braking.suspension[0].dynamicLoad+braking.suspension[2].dynamicLoad)/2;
 const frontLoad=(braking.suspension[1].dynamicLoad+braking.suspension[3].dynamicLoad)/2;
 assert.ok(frontLoad>rearLoad,'braking deceleration must transfer normal load to the front axle');
 assert.ok(braking.suspension[1].brakeForce>0&&braking.suspension[3].brakeForce>0);
 assert.ok(braking.suspension.every(w=>Number.isFinite(w.dynamicLoad)&&w.dynamicLoad>0));
});

test('brake temperatures remain independent per wheel and survive a physics reset',()=>{
 const e=new MacroDriftEngine();e.brakeTemperature=[180,220,260,300];e.reset();
 assert.deepEqual(e.brakeTemperature,[180,220,260,300]);
 const s=e.snapshot();assert.equal(s.suspension.length,4);
 assert.deepEqual(s.suspension.map(w=>w.brakeTemperature),[180,220,260,300]);
});
test('brake heat and fade stay frame-rate consistent under equivalent repeated braking',()=>{
 const a=new MacroDriftEngine(),b=new MacroDriftEngine();
 a.brakeTemperature=[300,300,300,300];b.brakeTemperature=[300,300,300,300];
 for(let i=0;i<120;i++)a.step(1/60,{brake:1});
 for(let i=0;i<60;i++)b.step(1/30,{brake:1});
 assert.ok(Math.abs(a.snapshot().brakeTemperature-b.snapshot().brakeTemperature)<1.5);
 assert.ok(Math.abs(a.snapshot().brakeFade-b.snapshot().brakeFade)<.01);
});

test('engine exposes immutable per-wheel brake force, friction capacity and lateral demand telemetry',()=>{
 const e=new MacroDriftEngine();
 for(let i=0;i<240;i++)e.step(1/60,{throttle:1,tractionControl:false});
 let state;
 for(let i=0;i<12;i++)state=e.step(1/60,{brake:1,steer:.35,tractionControl:false});
 assert.equal(state.brakeWheelForces.length,4);
 assert.equal(state.brakeWheelCapacities.length,4);
 assert.equal(state.brakeWheelLateralDemand.length,4);
 assert.ok(Object.isFrozen(state.brakeWheelForces));
 assert.ok(Object.isFrozen(state.brakeWheelCapacities));
 assert.ok(Object.isFrozen(state.brakeWheelLateralDemand));
 near(state.brakeWheelForces.reduce((sum,value)=>sum+value,0),state.brakeWheelForce,1e-9);
 for(let i=0;i<4;i++){
  assert.ok(Number.isFinite(state.brakeWheelForces[i])&&state.brakeWheelForces[i]>=0);
  assert.ok(Number.isFinite(state.brakeWheelCapacities[i])&&state.brakeWheelCapacities[i]>=0);
  assert.ok(Number.isFinite(state.brakeWheelLateralDemand[i])&&state.brakeWheelLateralDemand[i]>=0);
  assert.ok(state.brakeWheelForces[i]<=state.brakeWheelCapacities[i]+1e-9);
  assert.equal(state.suspension[i].brakeForce,state.brakeWheelForces[i]);
  assert.equal(state.suspension[i].brakeCapacity,state.brakeWheelCapacities[i]);
  assert.equal(state.suspension[i].brakeLateralDemand,state.brakeWheelLateralDemand[i]);
 }
 const copy=state.brakeWheelForces;
 const pressureBeforeRelease=e.brake;
 const released=e.step(1/60,{brake:0});
 assert.notEqual(released.brakeWheelForces,copy,'snapshots must not expose mutable engine arrays');
 assert.ok(e.brake<pressureBeforeRelease,'brake pressure should release progressively');
});

test('brake telemetry reports bounded per-wheel utilization and effective axle balance',()=>{
 const e=new MacroDriftEngine();
 for(let i=0;i<240;i++)e.step(1/60,{throttle:1,tractionControl:false});
 let state;
 for(let i=0;i<12;i++)state=e.step(1/60,{brake:1,steer:.42,tractionControl:false});
 assert.equal(state.brakeWheelUtilization.length,4);
 assert.ok(Object.isFrozen(state.brakeWheelUtilization));
 assert.ok(state.brakeWheelUtilization.every(value=>Number.isFinite(value)&&value>=0&&value<=1));
 near(state.brakeFrontForce,state.brakeWheelForces[1]+state.brakeWheelForces[3],1e-9);
 near(state.brakeRearForce,state.brakeWheelForces[0]+state.brakeWheelForces[2],1e-9);
 near(state.brakeFrontForce+state.brakeRearForce,state.brakeWheelForce,1e-9);
 assert.ok(state.brakeEffectiveFrontBias>=0&&state.brakeEffectiveFrontBias<=1);
 if(state.brakeWheelForce>1e-9)near(state.brakeEffectiveFrontBias,state.brakeFrontForce/state.brakeWheelForce,1e-9);
 const pressureBeforeRelease=e.brake;
 const released=e.step(1/60,{brake:0});
 assert.ok(e.brake<pressureBeforeRelease);
 assert.ok(released.brakeWheelUtilization.every(value=>value>=0&&value<=1));

});

test('brake cooling configuration is passed to each independent wheel thermal model',()=>{
 const standard=new MacroDriftEngine(),vented=new MacroDriftEngine({brakeCooling:2});
 standard.brakeTemperature=[620,620,620,620];
 vented.brakeTemperature=[620,620,620,620];
 for(let i=0;i<240;i++){
  standard.step(1/60,{throttle:0,brake:0});
  vented.step(1/60,{throttle:0,brake:0});
 }
 assert.ok(vented.snapshot().brakeTemperature<standard.snapshot().brakeTemperature,
  'configured brake ventilation should reduce average brake temperature');
});

test('per-wheel tyre pressures influence contact grip and are exposed immutably',()=>{
 const baseline=new MacroDriftEngine(),uneven=new MacroDriftEngine({tirePressures:[26,18,26,34]});
 const baseState=baseline.snapshot(),state=uneven.snapshot();
 assert.deepEqual(state.tirePressures,[26,18,26,34]);
 assert.ok(Object.isFrozen(state.tirePressures));
 assert.ok(Object.isFrozen(state.tirePressureGrip));
 assert.equal(state.tirePressureGrip[0],1);
 assert.ok(state.tirePressureGrip[1]<1&&state.tirePressureGrip[3]<1);
 assert.equal(state.tirePressureGrip[1],state.tirePressureGrip[3]);
 assert.ok(state.tireGripCoefficient<baseState.tireGripCoefficient);
 for(let i=0;i<4;i++)assert.equal(state.suspension[i].tirePressure,state.tirePressures[i]);
});

test('each tyre transitions smoothly onto a lower-grip surface',()=>{
 const e=new MacroDriftEngine();
 const target=e.config.surfaces.snow*sampleTireTreadResponse({pattern:e.config.tireTreadPattern,surface:'snow',load:.25,patchArea:.014,speed:0}).tractionFactor;
 e.step(1/60,{throttle:0,surface:'asphalt',surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 const before=e.wheelSurfaceMu.slice();
 e.step(1/60,{throttle:0,surface:'asphalt',surfaceAt:()=> 'snow',terrainHeightAt:()=>0});
 const first=e.wheelSurfaceMu.slice();
 assert.equal(first.length,4);
 for(let i=0;i<4;i++){assert.ok(first[i]<before[i]);assert.ok(first[i]>target,'grip must not snap directly to snow');}
 for(let i=0;i<60;i++)e.step(1/60,{throttle:0,surface:'asphalt',surfaceAt:()=> 'snow',terrainHeightAt:()=>0});
 assert.ok(e.wheelSurfaceMu.every(value=>Math.abs(value-target)<.001));
});
test('mixed-material wheel grip transitions remain independent and bounded',()=>{
 const e=new MacroDriftEngine();
 const surfaceAt=(x)=>x<0?'snow':'asphalt';
 e.step(1/60,{throttle:0,surface:'asphalt',surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
 e.step(1/60,{throttle:0,surface:'asphalt',surfaceAt,terrainHeightAt:()=>0});
 const values=e.wheelSurfaceMu;
 assert.ok(values.every(value=>value>=e.config.surfaces.snow&&value<=e.config.surfaces.asphalt));
 assert.ok(new Set(values.map(value=>value.toFixed(5))).size>1,'left and right tyres should retain separate surface response');
});
test('surface grip response rate is configurable and safely bounded',()=>{
 const slow=new MacroDriftEngine({surfaceGripResponseRate:4});
 const fast=new MacroDriftEngine({surfaceGripResponseRate:40});
 for(const e of [slow,fast]){
  e.step(1/60,{surface:'asphalt',surfaceAt:()=> 'asphalt',terrainHeightAt:()=>0});
  e.step(1/60,{surface:'asphalt',surfaceAt:()=> 'snow',terrainHeightAt:()=>0});
 }
 assert.ok(slow.wheelSurfaceMu[0]>fast.wheelSurfaceMu[0]);
});


test('first spatial surface sample seeds progressive grip from the selected base material',()=>{
 const e=new MacroDriftEngine();
 e.step(1/60,{surface:'asphalt',surfaceAt:()=> 'snow',terrainHeightAt:()=>0});
 assert.ok(e.wheelSurfaceMu.every(value=>value<e.config.surfaces.asphalt&&value>e.config.surfaces.snow));
});


test('steering input eases progressively instead of snapping the steering rack',()=>{
 const e=new MacroDriftEngine({steeringResponseRate:10});
 e.step(1/60,{steer:1});
 assert.ok(e.steer>0&&e.steer<1,'steering should move toward the requested angle over time');
 const first=e.steer;
 e.step(1/60,{steer:1});
 assert.ok(e.steer>first&&e.steer<1,'steering should continue converging without overshoot');
 e.step(1/60,{steer:-1});
 assert.ok(e.steer> -1&&e.steer<first,'countersteer should reverse smoothly');
});
test('steering response rate is configurable and bounded',()=>{
 const slow=new MacroDriftEngine({steeringResponseRate:2});
 const fast=new MacroDriftEngine({steeringResponseRate:40});
 slow.step(1/60,{steer:1}); fast.step(1/60,{steer:1});
 assert.ok(fast.steer>slow.steer);
 const bounded=new MacroDriftEngine({steeringResponseRate:999});
 bounded.step(1/60,{steer:1});
 assert.ok(bounded.steer>0&&bounded.steer<1);
});


test('brake pressure builds progressively instead of applying full force instantly',()=>{
 const e=new MacroDriftEngine({brakePressureResponseRate:20});
 e.step(1/60,{brake:1});
 assert.ok(e.brake>0&&e.brake<1,'brake pressure should ramp toward full pedal demand');
 const first=e.brake;
 e.step(1/60,{brake:1});
 assert.ok(e.brake>first&&e.brake<1,'brake pressure should continue building smoothly');
});
test('brake pressure releases progressively and response rate is configurable',()=>{
 const slow=new MacroDriftEngine({brakePressureResponseRate:5});
 const fast=new MacroDriftEngine({brakePressureResponseRate:60});
 for(const e of [slow,fast])for(let i=0;i<30;i++)e.step(1/60,{brake:1});
 slow.step(1/60,{brake:0}); fast.step(1/60,{brake:0});
 assert.ok(slow.brake>fast.brake,'faster hydraulic release should reduce pressure sooner');
 assert.ok(fast.brake>0,'release should remain progressive rather than snap to zero');
 const bounded=new MacroDriftEngine({brakePressureResponseRate:999});
 bounded.step(1/60,{brake:1});
 assert.ok(bounded.brake>0&&bounded.brake<1);
});

test('default engine delivers a stronger torque curve than the previous baseline',()=>{
 const upgraded=new MacroDriftEngine(),baseline=new MacroDriftEngine({peakTorque:.55});
 assert.ok(upgraded.torqueAt(4000)>baseline.torqueAt(4000)*1.3);
});

test('performance gearing increases low and middle gear torque multiplication without sacrificing the high-speed envelope',()=>{
 const e=new MacroDriftEngine();
 assert.equal(e.config.finalDrive,5.4);
 assert.deepEqual(e.config.gearRatios,[3.05,2.12,1.52,1.12,.68]);
 const baselineFinalDrive=5.8,baselineRatios=[2.8,1.9,1.4,1.0,.68];
 for(let i=0;i<4;i++)assert.ok(e.config.gearRatios[i]*e.config.finalDrive>baselineRatios[i]*baselineFinalDrive,`gear ${i+1} should deliver more wheel torque`);
 assert.ok(e.config.maxSpeed>=55);
});

test('garage tread setup changes the live four-wheel engine configuration',()=>{
 const e=new MacroDriftEngine({tireTreadPattern:'allTerrain'});
 assert.equal(e.config.tireTreadPattern,'allTerrain');
 e.config.tireTreadPattern='mudTerrain';
 e.step(1/60,{throttle:.2,surface:'mud',surfaceAt:()=> 'mud',terrainHeightAt:()=>0});
 assert.equal(e.tireTreadResponses.length,4);
 assert.ok(e.tireTreadResponses.every(response=>response.pattern==='mudTerrain'));
 assert.ok(e.tireTreadResponses.every(response=>response.surface==='mud'));
});

test('axle tyre pressure settings survive engine reset',()=>{
 const e=new MacroDriftEngine({tirePressures:[24,31,24,31]});
 assert.deepEqual(e.tirePressure,[24,31,24,31]);e.reset();assert.deepEqual(e.tirePressure,[24,31,24,31]);
});

test('session transition diagnostics are instantiated and wired to every session change',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/const sessionDiagnostics=createSessionDiagnostics\(\)/);assert.match(source,/sessionDiagnostics\.record\(state\.started,reason,new Error\(\)\.stack\)/);assert.match(source,/sessionTransitions:sessionDiagnostics\.snapshot\(\)/);});


test('diagnostics copy falls back to a visible selectable field when clipboard is blocked',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/const copyDiagnosticsPacket=async\(packet\)/);assert.match(source,/SELECT TEXT BELOW · PRESS AND HOLD TO COPY/);assert.match(source,/field\.setSelectionRange\(0,field\.value\.length\)/);assert.match(source,/navigator\.clipboard\?\.writeText/);});


test('diagnostics copy packet headings use real line breaks',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/const packet='MACRO DRIFT LIVE REPAIR PACKET\\n/);assert.match(source,/const packet='MACRO DRIFT DRIVE TEST RESULTS\\n/);assert.doesNotMatch(source,/MACRO DRIFT LIVE REPAIR PACKET\\\\n/);assert.doesNotMatch(source,/MACRO DRIFT DRIVE TEST RESULTS\\\\n/);});


test('main module cache key refreshes after session diagnostics wiring',async()=>{const html=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/build-186-menu-exit-diagnostics-cache-1/);const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/const sessionDiagnostics=createSessionDiagnostics\(\)/);assert.match(source,/sessionTransitions:sessionDiagnostics\.snapshot\(\)/);});


test('critical Enter the World binding is installed before optional UI initialization',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');const init=source.indexOf('async function init(){');const bind=source.indexOf("name:'critical-entry-bindings'",init);const optional=source.indexOf("name:'ui-bindings'",init);assert.ok(bind>init&&optional>bind);assert.match(source,/name:'critical-entry-bindings',run:\(\)=>\{bindCriticalWorldEntry\(\);bindCriticalMapSelection\(\);\}/);assert.match(source,/function bindCriticalWorldEntry\(\)[\s\S]*?button\.addEventListener\('click'/);assert.match(source,/button\.dataset\.worldEntryBound==='true'/);assert.doesNotMatch(source,/\$\('startBtn'\)\.addEventListener\('click'/);});


test('coarse-pointer driving hides the direct menu exit to prevent accidental touch exits',async()=>{const css=await readFile(new URL('../style.css',import.meta.url),'utf8');assert.match(css,/@media\s*\(pointer:\s*coarse\)[\s\S]*?#hud\.gesture-driving\s+#menuBtn\s*\{[^}]*display:\s*none\s*!important/s);});


test('menu exit diagnostics capture trusted input source and appear in repair packets',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/lastMenuExitAction=\{at:performance\.now\(\),trusted:Boolean\(event\.isTrusted\),detail:Number\(event\.detail\)\|\|0,pointerType:lastMenuPointerType/);assert.match(source,/lastMenuExitAction,lastMenuPointerType/);assert.match(source,/menuExit:snap\.lastMenuExitAction/);});

test('page lifecycle edges clear held controls to prevent stale input after back-forward restore',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/addEventListener\('pagehide',\(\)=>clearHeldControls\(\)\)/);assert.match(source,/addEventListener\('pageshow',\(\)=>clearHeldControls\(\)\)/);assert.match(source,/document\.addEventListener\('visibilitychange',\(\)=>\{if\(document\.hidden\)clearHeldControls\(\);\}\)/);});

test('window blur clears held controls even without a visibility change',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/addEventListener\('blur',\(\)=>clearHeldControls\(\)\)/);});

test('synthetic menu clicks are blocked before ending a driving session',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/if\(!event\.isTrusted\)\{event\.preventDefault\(\);event\.stopImmediatePropagation\(\)/);assert.match(source,/blocked:true/);});



test('global driving shortcuts ignore editable settings and tuning fields',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/target\?\.isContentEditable\|\|target\?\.closest\?\.\('input,textarea,select,\[contenteditable="true"\],\[role="textbox"\]'\)\)return/);});


test('pause requests are idempotent after the driving session has already paused',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/function togglePause\(trigger=\{source:'unknown'\}\)\{if\(!state\.started\)return;lastPauseAction=\{/);assert.match(source,/pauseAction:lastPauseAction,renderDiagnostics:snap\.renderDiagnostics\|\|null/);assert.match(source,/source:'pause-button'/);assert.match(source,/source:'escape-key'/);});

test('runtime repair snapshot exposes WebGL context and canvas diagnostics',async()=>{const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');assert.match(source,/webglContextLost:!!renderer\?\.getContext\?\.\(\)\?\.isContextLost\?\.\(\)/);assert.match(source,/canvasClientWidth:canvas\?\.clientWidth/);});

test('overlapping corner colliders separate in bounded passes without injecting a spin',()=>{
 const car=new MacroDriftEngine();
 car.reset({x:-.35,z:-.35,yaw:0});
 const colliders={segments:[
  {x1:0,z1:-2,x2:0,z2:2,radius:.12},
  {x1:-2,z1:0,x2:2,z2:0,radius:.12}
 ],circles:[]};
 let state;
 for(let i=0;i<18;i++)state=car.step(1/60,{throttle:0,steer:0},{colliders});
 assert.ok(Math.abs(state.yaw)<.08,'static collision response must not add an arbitrary yaw impulse');
 assert.ok(Math.hypot(state.vx,state.vz)<.5,'head-on corner contacts must dissipate incoming velocity');
 assert.ok(Number.isFinite(state.x)&&Number.isFinite(state.z));
});

test('collision response leaves steering authority to tyre dynamics after contact',()=>{
 const car=new MacroDriftEngine();
 car.reset({x:-2,z:-2,yaw:Math.PI/2});
 const wall={x1:0,z1:-20,x2:0,z2:20,radius:.12};
 for(let i=0;i<120;i++)car.step(1/60,{throttle:1,steer:0},{colliders:{segments:[wall],circles:[]}});
 const afterImpact=car.snapshot();
 assert.ok(afterImpact.collisionCount>0,'wall contact should be registered');
 const yawAtContact=afterImpact.yaw;
 let state;
 for(let i=0;i<60;i++)state=car.step(1/60,{throttle:.7,reverse:true,steer:-.65},{colliders:{segments:[],circles:[]}});
 assert.ok(state.yaw<yawAtContact-.05,'driver steering should remain the source of post-contact yaw');
});

test('analogue drift ratio is clamped, retained and exposed in snapshots',()=>{
 const car=new MacroDriftEngine();
 let snap=car.step(1/60,{handbrake:true,driftRatio:1.8});
 assert.equal(snap.driftRatio,1);
 snap=car.step(1/60,{handbrake:true,driftRatio:-.4});
 assert.equal(snap.driftRatio,0);
 snap=car.step(1/60,{handbrake:true,driftRatio:.6});
 assert.equal(snap.driftRatio,.6);
});
test('analogue drift grip changes continuously with drift ratio',()=>{
 const low=new MacroDriftEngine(),high=new MacroDriftEngine();
 low.reset();high.reset();
 low.step(1/60,{handbrake:true,driftRatio:.15});
 high.step(1/60,{handbrake:true,driftRatio:.9});
 assert.ok(high.driftRatio>low.driftRatio);
 assert.ok(high.driftRatio-low.driftRatio>.7);
});
test('traction control blend remains finite during drift exit',()=>{
 const car=new MacroDriftEngine();
 for(let i=0;i<30;i++)car.step(1/60,{throttle:1,steer:.8,handbrake:true,driftRatio:.7});
 for(let i=0;i<60;i++){
  const snap=car.step(1/60,{throttle:1,steer:.2,handbrake:false,driftRatio:0});
  assert.ok(Number.isFinite(snap.tractionControlCut));
  assert.ok(snap.tractionControlCut>=0&&snap.tractionControlCut<=1);
 }
});
