import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MacroDriftEngine } from '../src/engine.js';
import { DrivingAudioEngine } from '../src/drivingAudio.js';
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
  assert.equal(s.rpm,1050);
  for(const value of Object.values(s))if(typeof value==='number')assert.ok(Number.isFinite(value));
});

test('expanded-world player spawn stays inside physics bounds and joystick axes drive the live engine',async()=>{
 const {readDriveStick,composeGestureControls}=await import('../src/inputControls.js');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('const WORLD_PHYSICS_BOUNDS=Object.freeze({minX:-560,maxX:560,minZ:-560,maxZ:560})'));
 assert.ok(main.includes("activeGameMode==='openWorld'?OPEN_WORLD_PHYSICS_BOUNDS:WORLD_PHYSICS_BOUNDS"));
 assert.ok(main.includes('const OPEN_WORLD_PHYSICS_BOUNDS=Object.freeze({minX:-5000,maxX:5000,minZ:-5000,maxZ:5000})'));
 assert.ok(main.includes("colliders:activeGameMode==='openWorld'?{segments:[],circles:[]}:TRACK_COLLIDERS"));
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
 assert.ok(turning.steer>.9,'horizontal joystick must reach full steering authority');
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








test('arcade steering responds more directly and drift assist still allows countersteering',()=>{
 const car=new MacroDriftEngine();car.reset({yaw:0});
 for(let i=0;i<90;i++)car.step(1/60,{throttle:.9,steer:.7});
 const turnYaw=car.snapshot().yaw;assert.ok(turnYaw<-.45,'arcade steering should produce a clear, responsive turn');
 const drift=new MacroDriftEngine();for(let i=0;i<150;i++)drift.step(1/60,{throttle:.9,steer:.65,handbrake:true});
 const before=drift.snapshot().yaw;drift.step(1/60,{throttle:.8,steer:-.65,handbrake:true});
 assert.ok(drift.snapshot().yaw>before,'opposite steering must countersteer against the drift rotation');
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
  assert.match(main,/let activeMapId=playerPreferences\.map/);
  assert.ok(main.includes("TRACK_COLLIDERS=openWorldLayout?{segments:[],circles:[]}:{...trackData.colliders"));
  assert.ok(main.includes("colliders:activeGameMode==='openWorld'?{segments:[],circles:[]}:TRACK_COLLIDERS"));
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
  assert.ok(main.includes('rival.pilot.step(rival.engine,dt,{traffic:[playerAudioState]})'));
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
  assert.ok(main.includes('rival.pilot.step(rival.engine,dt,{traffic:[playerAudioState]})'),'rival traffic context must include the player snapshot');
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
  assert.match(main,/\$\('startBtn'\)\.addEventListener\('click',showMapSelection\)/);
  assert.match(main,/document\.querySelectorAll\('\[data-map\]'\)/);
  const select=main.slice(main.indexOf('function selectMap('),main.indexOf('function showMenuTab('));
  assert.match(select,/buildWorld\(\)/);
  assert.doesNotMatch(select,/startGame\(\)/);
  assert.ok(main.includes("$('startRaceBtn').addEventListener"));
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
 assert.match(main,/state\.reverse=controls\.reverse/);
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
 assert.ok(engine.includes('boostTorqueMultiplier:2.15'));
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

test('engine audio uses the uploaded idle and loaded recordings instead of a synthetic exhaust',async()=>{
 const audio=await readFile(new URL('../src/drivingAudio.js',import.meta.url),'utf8');
 assert.match(audio,/createSeamlessLoop\(recording,29\.8,2\.5/);
 assert.match(audio,/createSeamlessLoop\(recording,17\.8,2\.5/);
 assert.match(audio,/engine-idle/);
 assert.match(audio,/engine-load/);
 assert.doesNotMatch(audio,/createOscillator|exhaustOsc|exhaustGain/);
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


test('driving audio does not add synthetic rolling-road noise to the uploaded recordings',async()=>{
 const audio=await readFile(new URL('../src/drivingAudio.js',import.meta.url),'utf8');
 assert.doesNotMatch(audio,/roadNoise|roadGain|surfaceRumble|createOscillator/);
 assert.match(audio,/this\.masterGain\.gain\.setTargetAtTime/);
});

test('gear changes alter the recorded engine pitch without adding synthetic shift clicks',async()=>{
 const audio=await readFile(new URL('../src/drivingAudio.js',import.meta.url),'utf8');
 assert.match(audio,/this\._shiftStart=now/);
 assert.match(audio,/this\._shiftEnd=now\+\.15/);
 assert.match(audio,/this\._shiftFloor=sim\.gear>this\._lastGear\?\.91:\.96/);
 assert.doesNotMatch(audio,/playShiftPop|exhaustGain|createOscillator/);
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

test('wheelspin telemetry does not create a metallic tyre-squeal layer',async()=>{
 const audio=await readFile(new URL('../src/drivingAudio.js',import.meta.url),'utf8');
 assert.doesNotMatch(audio,/wheelspinGain|screechGain|brakeGain|createOscillator|createBuffer\(1/);
 assert.doesNotMatch(audio,/tyre-screech\.wav/);
});

test('recorded engine blend is controlled by real RPM and engine load, not synthetic overrun',async()=>{
 const audio=await readFile(new URL('../src/drivingAudio.js',import.meta.url),'utf8');
 assert.match(audio,/const loadBlend=clamp\(Math\.max\(engineLoad\*\.9,rpm\*\.86\),0,1\)/);
 assert.doesNotMatch(audio,/overrun|engOsc|exhaustOsc|createOscillator/);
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


test('drive-by audio is triggered by an actual rival pass, never by player speed',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=source.indexOf('for(const rival of rivalDrivers){');
 const rivalLoop=source.slice(start,source.indexOf('frameSyncInputs();',start));
 assert.match(rivalLoop,/previousPassForward\*passForward<0/,'pass-by must require the rival to cross the player position');
 assert.match(rivalLoop,/Math\.abs\(passLateral\)<3\.2/,'pass-by must be spatially close to the player');
 assert.match(rivalLoop,/relativePassSpeed>7/,'pass-by must require meaningful relative speed');
 assert.match(rivalLoop,/drivingAudio\.playDriveBy\(relativePassSpeed\)/,'the uploaded pass-by sample must be called from the rival pass event');
 const audio=await readFile(new URL('../src/drivingAudio.js',import.meta.url),'utf8');
 assert.doesNotMatch(audio,/speedNorm|_driveByArmed/,'player speed thresholds must not trigger drive-by audio');
});

test('live gameplay frame feeds engine telemetry into the audio engine',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const physicsStep=source.indexOf('const sim=engine.step(dt,');
 const audioUpdate=source.indexOf('updateEngineAudio();',physicsStep);
 const telemetryPublish=source.indexOf('latestSim=sim;',physicsStep);
 assert.ok(physicsStep>=0,'gameplay loop must execute the physics step');
 assert.ok(telemetryPublish>physicsStep,'gameplay loop must publish the current physics snapshot');
 assert.ok(audioUpdate>telemetryPublish,'audio engine must receive live telemetry after every physics step');
 assert.ok(source.includes('drivingAudio.update(engine.snapshot(),state.started);'),'audio update must pass the current engine snapshot and session state');
});


test('mobile sound unlock resumes the actual driving AudioContext from the user gesture',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=source.slice(source.indexOf('function startEngineAudio(playIgnition=false)'),source.indexOf('function updateEngineAudio()'));
 assert.match(start,/drivingAudio\.ctx\?\.state==='suspended'/,'resume check must target the driving audio context');
 assert.match(start,/drivingAudio\.ctx\.resume\(\)/,'resume the same context that owns the engine and tyre sounds');
 assert.doesNotMatch(start,/audioContext\?\.state==='suspended'/,'do not resume the unrelated one-shot audio context');
 assert.match(source,/function setSoundEnabled\(enabled\)[\s\S]*?if\(state\.sound\)startEngineAudio\(false\)/,'turning sound on must initialize audio without replaying ignition');
 assert.match(source,/settingsSoundBtn'\)\.addEventListener\('click',\(\)=>\{setSoundEnabled\(!state\.sound\)/,'settings toggle must unlock sound inside its tap handler');
 assert.match(source,/soundBtn'\)\.addEventListener\('click',\(\)=>\{setSoundEnabled\(!state\.sound\)/,'HUD sound toggle must unlock sound inside its tap handler');
});


test('uploaded audio recordings play only in their matching driving events',async()=>{
 const previousWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
 const previousFetch=Object.getOwnPropertyDescriptor(globalThis,'fetch');
 class Param{constructor(){this.value=0;}setValueAtTime(v){this.value=v;}setTargetAtTime(v){this.value=v;}cancelScheduledValues(){}}
 class BufferMock{
  constructor(duration,sampleRate=1000,channels=2){this.duration=duration;this.sampleRate=sampleRate;this.numberOfChannels=channels;this.length=Math.floor(duration*sampleRate);this.channels=Array.from({length:channels},()=>new Float32Array(this.length));}
  getChannelData(channel){return this.channels[channel];}
 }
 class Node{
  constructor(){this.gain=new Param();this.playbackRate=new Param();this.connections=[];this.started=false;this.startArgs=null;}
  connect(target){this.connections.push(target);return target;}
  start(...args){this.started=true;this.startArgs=args;}
  stop(){this.started=false;}
  disconnect(){}
 }
 class FakeAudioContext{
  constructor(){this.state='running';this.currentTime=1;this.destination=new Node();this.sources=[];this.decodeCount=0;this.oscillatorCount=0;}
  createGain(){return new Node();}
  createBiquadFilter(){const node=new Node();node.frequency=new Param();node.Q=new Param();node.type='lowpass';return node;}
  createBuffer(channels,length,sampleRate){return new BufferMock(length/sampleRate,sampleRate,channels);}
  createBufferSource(){const source=new Node();this.sources.push(source);return source;}
  createOscillator(){this.oscillatorCount++;return new Node();}
  decodeAudioData(){const durations=[34.4,4.77,4.03,9.76,3.76];return Promise.resolve(new BufferMock(durations[this.decodeCount++]||1));}
  resume(){this.state='running';return Promise.resolve();}
 }
 try{
  Object.defineProperty(globalThis,'window',{configurable:true,writable:true,value:{AudioContext:FakeAudioContext}});
  Object.defineProperty(globalThis,'fetch',{configurable:true,writable:true,value:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(44)})});
  const audio=new DrivingAudioEngine();audio.init();await audio.loadAudioAssets();
  assert.ok(audio.assetBuffers['engine-loop']&&audio.assetBuffers['engine-start']&&audio.assetBuffers['turbo-whoosh']&&audio.assetBuffers.impact&&audio.assetBuffers['drive-by'],'all five driving recordings must decode');
  assert.equal(audio.assetBuffers['tyre-screech'],undefined,'the squeaky micro-sample must never enter the audio graph');
  assert.ok(audio.driftLoop?.source.started,'drift texture must use its own low-frequency friction bed');
  assert.equal(audio.engineLoopBuffers.idle.duration,2.5,'idle loop must use a stable excerpt, not the complete changing recording');
  assert.equal(audio.engineLoopBuffers.load.duration,2.5,'loaded loop must use a stable excerpt, not the complete changing recording');
  assert.ok(audio.assetLoops['engine-idle']?.source.started&&audio.assetLoops['engine-load']?.source.started,'idle and loaded engine excerpts must run as separate controlled loops');
  assert.ok(audio.engineBass?.source.started,'loaded-engine recording must feed a separate filtered low-frequency body layer');
  assert.equal(audio.assetLoops.engine,undefined,'the full 34-second changing recording must never be looped');
  assert.equal(audio.ctx.oscillatorCount,0,'no tonal oscillators or metallic squeak generators may be created');
  const beforeIgnition=audio.ctx.sources.length;
  audio.startEngine();audio.startEngine();
  assert.equal(audio.ctx.sources.length,beforeIgnition+1,'ignition must be one one-shot per engine start');
  assert.deepEqual(audio.ctx.sources.at(-1).startArgs,[0,0,3.35],'ignition must stop after its audible startup portion');
  audio.ctx.currentTime=3;
  audio.update({rpm:8000,idleRpm:1050,redlineRpm:8000,throttle:1,engineLoad:1,speed:30,gear:3,boostActive:false},true);
  assert.ok(audio.assetLoops['engine-load'].gain.gain.value>audio.assetLoops['engine-idle'].gain.gain.value,'high RPM and load must crossfade to the loaded-engine excerpt');
  assert.ok(audio.assetLoops['engine-load'].source.playbackRate.value>1,'loaded engine pitch must respond to RPM');
  assert.ok(audio.engineBass.gain.gain.value>0,'low-frequency engine body must rise with loaded revs');
  assert.ok(audio.engineBass.filter.frequency.value<=250,'bass layer must stay in a controlled low-frequency band');
  const afterFastDrive=audio.ctx.sources.length;
  assert.equal(afterFastDrive,beforeIgnition+1,'player speed alone must not trigger a drive-by sample');
  audio.update({rpm:8000,throttle:1,engineLoad:1,speed:30,gear:3,boostActive:true},true);
  const afterBoost=audio.ctx.sources.length;
  assert.equal(afterBoost,afterFastDrive+1,'turbo whoosh must play when boost engages');
  assert.deepEqual(audio.ctx.sources.at(-1).startArgs,[0,0,1.65],'turbo whoosh must be trimmed to its audible transient');
  audio.update({rpm:8000,throttle:1,engineLoad:1,speed:30,gear:3,boostActive:true},true);
  assert.equal(audio.ctx.sources.length,afterBoost,'holding boost must not retrigger the whoosh');
  audio.update({rpm:6000,throttle:.5,engineLoad:.5,speed:20,gear:3,boostActive:false},true);
  assert.equal(audio.ctx.sources.length,afterBoost,'boost release must not replay the boost-engagement sample');
  audio.playImpact(2);
  assert.deepEqual(audio.ctx.sources.at(-1).startArgs,[0,0,2.6],'impact must use the short high-energy transient, not the full nine-second tail');
  audio.playDriveBy(18);
  assert.deepEqual(audio.ctx.sources.at(-1).startArgs,[0,0,2.1],'drive-by must be a finite pass-by one-shot');
  audio.enabled=false;audio.update({rpm:1050,throttle:0,engineLoad:0,gear:1,boostActive:false},true);
  assert.ok(audio.masterGain.gain.value<=.0001,'master mute must silence every active one-shot and engine loop');
  assert.ok(audio.assetLoops['engine-idle'].gain.gain.value<=.0001&&audio.assetLoops['engine-load'].gain.gain.value<=.0001,'master mute must also silence both engine beds');
  assert.ok(audio.engineBass.gain.gain.value<=.0001,'master mute must silence the low-frequency engine body');
  assert.ok(audio.driftLoop.gain.gain.value<=.0001,'master mute must silence the drift rumble too');
 }finally{
  if(previousWindow)Object.defineProperty(globalThis,'window',previousWindow);else delete globalThis.window;
  if(previousFetch)Object.defineProperty(globalThis,'fetch',previousFetch);else delete globalThis.fetch;
 }
});

test('drift rumble responds progressively to lateral slip and stays quiet in straight driving',async()=>{
 const {deriveAdaptiveAudioState}=await import('../src/drivingAudio.js');
 const straight=deriveAdaptiveAudioState({speed:24,slipAngle:.02,wheelSlipRatio:.7,drifting:false});
 const initiation=deriveAdaptiveAudioState({speed:24,slipAngle:.2,wheelSlipRatio:.3,drifting:true});
 const sustained=deriveAdaptiveAudioState({speed:24,slipAngle:.52,wheelSlipRatio:.72,drifting:true});
 const slow=deriveAdaptiveAudioState({speed:2,slipAngle:.6,wheelSlipRatio:.8,drifting:true});
 assert.equal(straight.driftGain,0,'longitudinal wheelspin must not sound like a cornering drift');
 assert.equal(slow.driftGain,0,'low-speed manoeuvres must not trigger sustained tyre audio');
 assert.ok(initiation.driftGain>0&&sustained.driftGain>initiation.driftGain,'tyre sound must build continuously with real lateral slip');
 assert.ok(sustained.driftGain<=.34,'drift layer must remain bounded beneath the engine mix');
});


test('drift audio is a low-frequency slip bed, never the squeaky tyre sample',async()=>{
 const previousWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
 const previousFetch=Object.getOwnPropertyDescriptor(globalThis,'fetch');
 class Param{constructor(){this.value=0;}setValueAtTime(v){this.value=v;}setTargetAtTime(v){this.value=v;}cancelScheduledValues(){}}
 class BufferMock{constructor(duration,sampleRate=1000,channels=2){this.duration=duration;this.sampleRate=sampleRate;this.numberOfChannels=channels;this.length=duration*sampleRate;this.channels=Array.from({length:channels},()=>new Float32Array(this.length));}getChannelData(c){return this.channels[c];}}
 class Node{constructor(){this.gain=new Param();this.playbackRate=new Param();this.pan=new Param();this.started=false;}connect(){return this;}start(){this.started=true;}stop(){this.started=false;}disconnect(){}}
 class FakeAudioContext{constructor(){this.state='running';this.currentTime=1;this.sampleRate=1000;this.destination=new Node();this.sources=[];this.decodeCount=0;}createGain(){return new Node();}createBuffer(c,l,r){return new BufferMock(l/r,r,c);}createBufferSource(){const s=new Node();this.sources.push(s);return s;}createBiquadFilter(){const f=new Node();f.frequency=new Param();f.Q=new Param();return f;}createStereoPanner(){return new Node();}decodeAudioData(){return Promise.resolve(new BufferMock([34.4,4.77,4.03,9.76,3.76][this.decodeCount++]));}resume(){return Promise.resolve();}}
 try{
  Object.defineProperty(globalThis,'window',{configurable:true,writable:true,value:{AudioContext:FakeAudioContext}});
  Object.defineProperty(globalThis,'fetch',{configurable:true,writable:true,value:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(44)})});
  const audio=new DrivingAudioEngine();audio.init();await audio.loadAudioAssets();
  audio.update({speed:24,slipAngle:.02,wheelSlipRatio:.8,drifting:false},true);
  assert.ok(audio.driftLoop.gain.gain.value<=.0001,'straight-line wheelspin must not trigger drift friction');
  audio.update({speed:24,slipAngle:.52,wheelSlipRatio:.72,drifting:true},true);
  assert.ok(audio.driftLoop.gain.gain.value>.01,'sustained lateral slip must create an audible drift texture');
  assert.ok(audio._driftFilter.frequency.value<1200,'drift texture must stay low-passed and non-squealing');
  assert.ok(audio.driftLoop.pan.pan.value>0,'drift texture must pan with the slip direction');
 }finally{
  if(previousWindow)Object.defineProperty(globalThis,'window',previousWindow);else delete globalThis.window;
  if(previousFetch)Object.defineProperty(globalThis,'fetch',previousFetch);else delete globalThis.fetch;
 }
});

test('engine bed fades in after ignition so the recorded starter and running engine do not collide',async()=>{
 const previousWindow=Object.getOwnPropertyDescriptor(globalThis,'window');
 const previousFetch=Object.getOwnPropertyDescriptor(globalThis,'fetch');
 class Param{constructor(){this.value=0;}setValueAtTime(v){this.value=v;}setTargetAtTime(v){this.value=v;}cancelScheduledValues(){}}
 class BufferMock{constructor(duration,sampleRate=1000,channels=2){this.duration=duration;this.sampleRate=sampleRate;this.numberOfChannels=channels;this.length=duration*sampleRate;this.channels=Array.from({length:channels},()=>new Float32Array(this.length));}getChannelData(c){return this.channels[c];}}
 class Node{constructor(){this.gain=new Param();this.playbackRate=new Param();this.started=false;}connect(){return this;}start(){this.started=true;}stop(){this.started=false;}disconnect(){}}
 class FakeAudioContext{constructor(){this.state='running';this.currentTime=10;this.destination=new Node();this.sources=[];this.decodeCount=0;}createGain(){return new Node();}createBuffer(c,l,r){return new BufferMock(l/r,r,c);}createBufferSource(){const s=new Node();this.sources.push(s);return s;}decodeAudioData(){return Promise.resolve(new BufferMock([34.4,4.77,4.03,9.76,3.76,1][this.decodeCount++]));}resume(){return Promise.resolve();}}
 try{
  Object.defineProperty(globalThis,'window',{configurable:true,writable:true,value:{AudioContext:FakeAudioContext}});
  Object.defineProperty(globalThis,'fetch',{configurable:true,writable:true,value:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(44)})});
  const audio=new DrivingAudioEngine();audio.init();await audio.loadAudioAssets();audio.armEngineStart();audio.startEngine();
  audio.ctx.currentTime=10.2;audio.update({rpm:1050,throttle:0,engineLoad:0,speed:0},true);
  assert.ok(audio.assetLoops['engine-idle'].gain.gain.value<=.001,'idle bed must stay tucked under the ignition transient');
  audio.ctx.currentTime=11.8;audio.update({rpm:1800,throttle:.2,engineLoad:.25,speed:2},true);
  assert.ok(audio.assetLoops['engine-idle'].gain.gain.value<=.001,'engine bed must not fight the starter while the car is still waiting to launch');
  audio.ctx.currentTime=13.1;audio.update({rpm:2200,throttle:.25,engineLoad:.3,speed:5},true);
  assert.ok(audio.assetLoops['engine-idle'].gain.gain.value>.001,'running engine must fade up as the ignition handoff completes');
 }finally{
  if(previousWindow)Object.defineProperty(globalThis,'window',previousWindow);else delete globalThis.window;
  if(previousFetch)Object.defineProperty(globalThis,'fetch',previousFetch);else delete globalThis.fetch;
 }
});

test('audio telemetry controls engine layers without inventing tyre or brake squeal',async()=>{
 const {deriveAdaptiveAudioState}=await import('../src/drivingAudio.js');
 const idle=deriveAdaptiveAudioState({rpm:1050,idleRpm:1050,redlineRpm:8000,throttle:0,engineLoad:0});
 const acceleration=deriveAdaptiveAudioState({rpm:5200,idleRpm:1050,redlineRpm:8000,throttle:.82,engineLoad:.78});
 const redline=deriveAdaptiveAudioState({rpm:8000,idleRpm:1050,redlineRpm:8000,throttle:1,engineLoad:1});
 const reverse=deriveAdaptiveAudioState({rpm:3100,throttle:.4,engineLoad:.4,reverse:true});
 assert.equal(idle.loadBlend,0,'stationary idle must stay on the idle recording');
 assert.ok(acceleration.loadBlend>idle.loadBlend,'engine load must crossfade toward the loaded recording');
 assert.ok(redline.loadBlend>acceleration.loadBlend,'high RPM must continue the engine-state crossfade');
 assert.ok(redline.idleRate>idle.idleRate&&redline.loadRate>acceleration.loadRate,'recorded engine beds must follow RPM');
 assert.ok(redline.engineGain>idle.engineGain,'engine gain must respond to engine load');
 assert.ok(reverse.reverse&&reverse.loadRate<deriveAdaptiveAudioState({rpm:3100,throttle:.4,engineLoad:.4}).loadRate,'reverse must have a small distinct pitch offset');
 for(const state of [idle,acceleration,redline,reverse])for(const value of Object.values(state))if(typeof value==='number')assert.ok(Number.isFinite(value),'audio controls must remain finite');
 assert.equal('tyreGain' in redline,false,'no procedural tyre squeal layer may be synthesized');
 assert.equal('brakeSquealGain' in redline,false,'no procedural brake squeal layer may be synthesized');
 assert.equal('roadGain' in redline,false,'no synthetic road-noise layer may be mixed into the uploaded recordings');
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
 
test('camera follow modes lag independently while fixed camera follows position but holds its viewing direction',async()=>{
 const {ActionCameraController,CloseCameraController,SteadyCameraController,FixedCameraController}=await import('../src/viewCameras.js');
 for(const Controller of [ActionCameraController,CloseCameraController,SteadyCameraController]){
  const camera=new Controller();camera.update(1/60,{x:0,y:0,z:0,yaw:0,speed:0});
  const before=camera.update(1/60,{x:0,y:0,z:0,yaw:0,speed:0});
  const after=camera.update(1/60,{x:10,y:0,z:0,yaw:0,speed:20});
  assert.notEqual(after.position.x,before.position.x,'follow camera position should ease toward the car');
  assert.notEqual(after.target.x,before.target.x,'follow camera aim point must also ease instead of instantly recentering the car');
 }
 const fixed=new FixedCameraController();const first=fixed.update(1/60,{x:0,y:0,z:0,yaw:0,speed:0});
 const moved=fixed.update(1/60,{x:20,y:0,z:0,yaw:0,speed:20});
 assert.ok(moved.position.x>first.position.x,'fixed-angle camera must travel with the car instead of staying at a world point');
 near(moved.target.x-first.target.x,moved.position.x-first.position.x,1e-6,'camera aim and position must translate together');
 let beforeTurn;
 for(let i=0;i<120;i++)beforeTurn=fixed.update(1/60,{x:20,y:0,z:0,yaw:0,speed:20});
 const afterTurn=fixed.update(1/60,{x:20,y:0,z:0,yaw:Math.PI/2,speed:20});
 near(afterTurn.target.x-beforeTurn.target.x,0,1e-6,'fixed camera viewing direction must not rotate with the car');
 near(afterTurn.target.z-beforeTurn.target.z,0,1e-6,'fixed camera viewing direction must remain anchored');
});

test('bundled driving WAV assets are valid, non-silent recordings and uploaded engine replaces the legacy loop',async()=>{
 const names=['engine-loop-user.wav','engine-start-user.wav','drive-by-user.wav','turbo-whoosh-user.wav','impact-user.wav','tyre-screech.wav'];
 const parseWav=buffer=>{
  assert.equal(buffer.toString('ascii',0,4),'RIFF','WAV must begin with RIFF');
  assert.equal(buffer.toString('ascii',8,12),'WAVE','RIFF asset must contain WAVE form');
  let offset=12,format=null,data=null,sampleRate=0,channels=0,bits=0;
  while(offset+8<=buffer.length){
   const id=buffer.toString('ascii',offset,offset+4),size=buffer.readUInt32LE(offset+4),start=offset+8;
   if(start+size>buffer.length)break;
   if(id==='fmt '){format=buffer.readUInt16LE(start);channels=buffer.readUInt16LE(start+2);sampleRate=buffer.readUInt32LE(start+4);bits=buffer.readUInt16LE(start+14);if(format===0xfffe&&size>=40)format=buffer.readUInt16LE(start+24);}
   if(id==='data'){data=buffer.subarray(start,start+size);break;}
   offset=start+size+(size%2);
  }
  assert.ok(format===1||format===3,'WAV must use PCM or IEEE float encoding');
  assert.ok(channels>=1&&channels<=2&&sampleRate>=8000&&sampleRate<=192000,'WAV format must have valid channels and sample rate');
  assert.ok(data&&data.length>4096,'WAV must contain a substantial audio payload');
  const duration=data.length/(sampleRate*channels*(bits/8));
  assert.ok(duration>=.12&&duration<=180,'recording duration must be bounded and usable for gameplay');
  let peak=0;
  if(format===1&&bits===16){for(let i=0;i<data.length;i+=2)peak=Math.max(peak,Math.abs(data.readInt16LE(i))/32768);}
  else if(format===1&&bits===24){for(let i=0;i+2<data.length;i+=3){let value=data[i]|(data[i+1]<<8)|(data[i+2]<<16);if(value&0x800000)value-=0x1000000;peak=Math.max(peak,Math.abs(value)/8388608);}}
  else if(format===3&&bits===32){for(let i=0;i<data.length;i+=4)peak=Math.max(peak,Math.abs(data.readFloatLE(i)));}
  else assert.fail('WAV bit depth must be 16-bit PCM, 24-bit PCM or 32-bit float');
  assert.ok(peak>.015&&peak<=1.1,'recording must contain audible, bounded signal');
  return {duration,peak};
 };
 const results={};
 for(const name of names){
  const bytes=await readFile(new URL('../assets/audio/'+name,import.meta.url));
  results[name]=parseWav(bytes);
 }
 const uploaded=await readFile(new URL('../assets/audio/engine-loop-user.wav',import.meta.url));
 const legacy=await readFile(new URL('../assets/audio/engine-loop.wav',import.meta.url));
 assert.notDeepEqual(uploaded,legacy,'uploaded engine recording must not silently fall back to the old bundled engine loop');
 assert.ok(results['engine-loop-user.wav'].duration>=1,'uploaded engine loop must be long enough for seamless continuous playback');
});

test('runtime movement diagnostics expose physics, rendered car and active camera separately',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/cameraMode:raceCameraMode/,'runtime snapshot must report the active independent camera controller');
 assert.match(main,/physicsPosition:physics/,'runtime snapshot must expose the physics world position');
 assert.match(main,/renderedCarPosition:rendered/,'runtime snapshot must expose the rendered vehicle root position');
 assert.match(main,/physicsRenderError:rendered\?Math\.hypot\(rendered\.x-physics\.x,rendered\.z-physics\.z\):null/,'runtime snapshot must quantify physics-to-render transform divergence');
 assert.match(main,/camera:view/,'runtime snapshot must expose camera position and viewing direction');
});

test('engine audio blend follows RPM and load while unrelated effects stay event-driven',async()=>{
 const {deriveAdaptiveAudioState}=await import('../src/drivingAudio.js');
 const idle=deriveAdaptiveAudioState({rpm:1050,throttle:0,engineLoad:0});
 const acceleration=deriveAdaptiveAudioState({rpm:5200,throttle:.82,engineLoad:.78});
 const redline=deriveAdaptiveAudioState({rpm:8000,throttle:1,engineLoad:1});
 const drift=deriveAdaptiveAudioState({rpm:6200,throttle:.8,engineLoad:.8,drifting:true,slipAngle:.48,wheelSlipRatio:.7});
 const boost=deriveAdaptiveAudioState({rpm:7400,throttle:1,engineLoad:1,boostActive:true});
 assert.ok(acceleration.engineGain>idle.engineGain&&acceleration.loadBlend>idle.loadBlend,'engine must respond to actual load');
 assert.ok(redline.loadBlend>acceleration.loadBlend,'high RPM must move the mix toward the loaded-engine sample');
 assert.ok(drift.loadBlend>acceleration.loadBlend,'drift throttle may affect engine load but must not create tyre squeal');
 assert.ok(boost.boostActive,'boost state must be available for a single event-triggered sample');
 assert.equal('tyreGain' in drift,false,'drift must not synthesize a metallic tyre layer');
 assert.equal('wheelspinGain' in drift,false,'wheelspin must not synthesize a second squeaking layer');
});

