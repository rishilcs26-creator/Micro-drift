import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { MacroDriftEngine } from '../src/engine.js';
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
 assert.ok(main.includes('...WORLD_PHYSICS_BOUNDS,colliders:TRACK_COLLIDERS'));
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

test('cockpit camera uses an analytically damped spring stable under long frames and chase obstruction avoids abrupt arm collapse',async()=>{
 const [cockpit,chase]=await Promise.all([
  readFile(new URL('../src/cockpitPOVCamera.js',import.meta.url),'utf8'),
  readFile(new URL('../src/dynamicChaseCamera.js',import.meta.url),'utf8')
 ]);
 assert.match(cockpit,/const omega=8\.5,decay=Math\.exp\(-omega\*dt\)/);
 assert.match(cockpit,/nextError=\(error\+j\*dt\)\*decay/);
 assert.match(cockpit,/this\.velocity\[a\]=\(this\.velocity\[a\]-omega\*j\*dt\)\*decay/);
 assert.match(cockpit,/if\(clamped!==this\.offset\[a\]\)this\.velocity\[a\]=0/);
 assert.match(chase,/THREE\.MathUtils\.damp\(this\.arm,wanted,18,dt\)/);
});
test('adaptive action camera locks world-up and removes drift-induced camera roll',async()=>{
 const source=await readFile(new URL('../src/adaptiveActionCamera.js',import.meta.url),'utf8');
 assert.match(source,/this\.roll=0/);
 assert.match(source,/this\.camera\.up\.set\(0,1,0\)/);
 assert.doesNotMatch(source,/applyAxisAngle\(this\.viewDirection,this\.roll\)/);
});
test('adaptive action camera filters drift, boost and orbit changes to prevent camera snapping',async()=>{
 const source=await readFile(new URL('../src/adaptiveActionCamera.js',import.meta.url),'utf8');
 assert.match(source,/this\.actionBlend=0;this\.boostBlend=0/);
 assert.match(source,/Math\.exp\(-\.72\*dt\)/);
 assert.match(source,/Math\.exp\(-\.8\*dt\)/);
 assert.match(source,/Math\.exp\(-1\.1\*dt\)/);
 assert.match(source,/67\+action\*1\.5\+boost\*\.8/);
});

test('driving camera framing uses low road-level chase and restrained cinematic perspectives',async()=>{
 const [chase,action,cinema]=await Promise.all(['dynamicChaseCamera.js','adaptiveActionCamera.js','adaptiveCinematicCamera.js'].map(n=>readFile(new URL('../src/'+n,import.meta.url),'utf8')));
 assert.match(chase,/baseDistance:8\.2,baseHeight:3\.25,lookAhead:10\.2/);
 assert.match(chase,/baseFov:66,maxSpeedFov:72/);
 assert.match(action,/cruiseDistance:7\.9,actionDistance:7\.65,cruiseHeight:3\.15,actionHeight:3\.05/);
 assert.match(cinema,/offset:\[0,2\.95,8\.2\],fov:67/);
 assert.match(cinema,/offset:\[0,6\.4,4\.4\],fov:70/);
});

test('camera directors use damped movement, low shake and stable cinematic shot hysteresis',async()=>{
  const [cinematic,chase,action,cockpit]=await Promise.all([
    readFile(new URL('../src/adaptiveCinematicCamera.js',import.meta.url),'utf8'),
    readFile(new URL('../src/dynamicChaseCamera.js',import.meta.url),'utf8'),
    readFile(new URL('../src/adaptiveActionCamera.js',import.meta.url),'utf8'),
    readFile(new URL('../src/cockpitPOVCamera.js',import.meta.url),'utf8')
  ]);
  assert.match(cinematic,/cutInterval:18/);assert.match(cinematic,/transitionRate:9/);assert.match(cinematic,/Math\.exp\(-16\*dt\)/);
  assert.match(cinematic,/best\.weight>current\.weight\+\.8/);
  assert.match(cinematic,/lookBack\?-1:1/);
  assert.match(chase,/const dist=this\.c\.baseDistance/);assert.match(chase,/this\.pos\.copy\(this\.ideal\)/);assert.doesNotMatch(chase,/speed\*\.006/);assert.match(chase,/Math\.exp\(-16\*dt\)/);
  assert.match(action,/const distance=this\.c\.cruiseDistance/);assert.match(action,/this\.camera\.position\.copy\(this\.desired\)/);assert.doesNotMatch(action,/speed\*\.009/);assert.match(action,/Math\.exp\(-16\*dt\)/);
  assert.match(cockpit,/amp=sf\[0\]\*\.08/);
  for(const source of [cinematic,chase,action])assert.doesNotMatch(source,/\*\.1\*trauma|\*\.12\*trauma|\*\.14\*trauma/);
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
  assert.match(main,/boost:state\.boostRequested/);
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
 assert.match(main,/routeProgressIndex=0;state\.lap=1;state\.checkpoint=0;state\.raceTime=0;state\.finished=false/);
 assert.match(main,/const target=routeCheckpoints\[routeProgressIndex\]/);
 assert.match(main,/routeProgressIndex=Math\.min\(routeCheckpoints\.length,routeProgressIndex\+1\)/);
 assert.match(main,/state\.checkpoint=Math\.min\(3,Math\.floor\(routeProgressIndex\/Math\.max\(1,routeCheckpoints\.length\)\*4\)\)/);
 assert.match(main,/if\(state\.lap>=3\)/);
 assert.match(main,/state\.lap=3;state\.checkpoint=3;state\.finished=true/);
 assert.match(main,/state\.lap=Math\.min\(3,state\.lap\+1\);routeProgressIndex=0;state\.checkpoint=0/);
 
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
  assert.match(main,/colliders:TRACK_COLLIDERS/);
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
  assert.ok(main.includes('rival.pilot.step(rival.engine,dt,{traffic:[engine.snapshot()]})'));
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
  assert.match(main,/rival\.pilot\.step\(rival\.engine,dt,\{traffic:\[engine\.snapshot\(\)\]\}\)/);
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
  assert.ok(game.indexOf('state.started=true')>=0);
  assert.ok(game.indexOf('state.started=true')<game.indexOf('DeviceOrientationEvent.requestPermission'));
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
 assert.match(main,/gesturePointers\.set\(e\.pointerId,record\)/);
 assert.match(main,/addEventListener\('pointerup',releaseGesture\)/);
 assert.match(main,/state\.throttle=controls\.throttle/);
 assert.match(main,/if\(!e\|\|e\.pointerId===undefined\|\|!gesturePointers\.has\(e\.pointerId\)\)return/);
 assert.doesNotMatch(main,/releaseThrottle|capturePointer\(accelerator/);
});
test('reverse control is verified from live engine telemetry, not just requested UI state',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 assert.match(bot,/LIVE_REVERSE_INPUT_NOT_APPLIED/);
 assert.match(bot,/sim\.reverse/);
 assert.match(bot,/Number\(sim\.throttle\)/);
 assert.match(bot,/LIVE_REVERSE_NO_RESPONSE/);
 assert.match(bot,/reverseInputSince/);
 assert.match(bot,/2600/);
});
test('gesture cancellation clears only the matching left or right input pointer',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/addEventListener\('pointercancel',releaseGesture\)/);
 assert.match(main,/gesturePointers\.delete\(e\.pointerId\)/);
 assert.match(main,/rightDriftGesture=\{active:false,drift:0\}/);
 assert.match(main,/if\(!e\|\|e\.pointerId===undefined\|\|!gesturePointers\.has\(e\.pointerId\)\)return/);
});
test('QA launch controls are not injected into the player top bar',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 assert.ok(!bot.includes("w.append(button('AUTO QA'"));
 assert.ok(bot.includes('The full-map audit is deliberately gated behind ?qa=1; normal play stays non-blocking.'));
 assert.match(bot,/if\(q==='1'\|\|q==='loop'\)/);
 assert.match(bot,/this\.active=false;this\.watchdog\.lastInputAt=performance\.now\(\)/);
});
test('reverse watchdog checks actual engine snapshot input and backward response',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 assert.match(bot,/sim\.reverse/);
 assert.match(bot,/Number\(sim\.throttle\)/);
 assert.match(bot,/LIVE_REVERSE_INPUT_NOT_APPLIED/);
 assert.match(bot,/LIVE_REVERSE_NO_RESPONSE/);
});


test('restart, stage-again and recovery clear all held player controls',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/function clearHeldControls\(\)/);
 for(const id of ['restartBtn','stageAgainBtn','recoverBtn']){
  const at=main.indexOf("$('"+id+"').addEventListener('click'");
  assert.ok(at>=0, id+' handler exists');
  assert.ok(main.slice(at,at+260).includes('clearHeldControls()'),id+' clears held controls');
 }
});
test('stage-again restarts the passive QA restart audit',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const at=main.indexOf("$('stageAgainBtn').addEventListener('click'");
 assert.ok(main.slice(at,at+500).includes("new CustomEvent('macrodrift:restart')"));
});


test('recovery clears pointer ownership as well as logical touch input',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/const heldPointerReleases=\[\]/);
 assert.match(main,/for\(const release of heldPointerReleases\)release\(\)/);
 assert.match(main,/heldPointerReleases\.push\(\(\)=>up\(\)\)/);
 assert.match(main,/gesturePointers\.clear\(\)/);
 assert.match(main,/heldPointerReleases\.push\(\(\)=>\{if\(driveStickPointer!==null\)resetDriveStick\(\);\}\)/);
});
test('joystick pointer ownership prevents a second finger from stealing drive and steering',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/if\(driveStickPointer!==null\|\|!state\.started\|\|state\.paused\|\|\$\('hud'\)\.classList\.contains\('hidden'\)\)return false/);
 assert.match(main,/if\(typeof driveStickPointer==='number'&&e\.pointerId===driveStickPointer\)updateDriveStick\(e\.clientX,e\.clientY\)/);
 assert.doesNotMatch(main,/wheel\.addEventListener\('pointerdown'/);
});
test('mobile app backgrounding clears all held driving controls',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/document\.addEventListener\('visibilitychange',\(\)=>\{if\(document\.hidden\)clearHeldControls\(\);\}\)/);
});


test('map props remain scenery and do not add hidden collision bodies to driving lines',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('function obstacleCirclesForMap(){'));
 assert.ok(main.includes('return [];'));
 assert.ok(main.includes('obstacleCirclesForMap(activeMapId)'));
 assert.ok(main.includes('x:-59,z:-5.8'));
});

test('large circular props deflect the car, register impact and keep telemetry finite',()=>{
 const e=new MacroDriftEngine();e.reset({x:0,z:0,yaw:-Math.PI/2});
 const obstacle={x:-1.2,z:0,radius:.55};
 let s;
 for(let i=0;i<100;i++)s=e.step(1/60,{throttle:1},{colliders:{segments:[],circles:[obstacle]}});
 s=e.snapshot();
 assert.ok(s.collisionCount>0,'prop contact must be counted');
 assert.ok(s.impactSpeed>0,'prop contact must record impact speed');
 assert.ok(Math.hypot(s.x-obstacle.x,s.z-obstacle.z)>=e.config.collisionRadius+obstacle.radius-.02,'car must not remain embedded in prop');
 for(const value of Object.values(s))if(typeof value==='number')assert.ok(Number.isFinite(value));
});

test('collision impulse loads the contacted axle and side through suspension',()=>{
 const e=new MacroDriftEngine();
 const wall={x1:-1.1,z1:4,x2:-1.1,z2:6,radius:.06};
 let s,maxSpringVelocity=0;
 for(let i=0;i<180;i++){s=e.step(1/60,{throttle:1},{colliders:{segments:[wall],circles:[]}});maxSpringVelocity=Math.max(maxSpringVelocity,...s.suspension.map(w=>Math.abs(w.velocity)));}
 assert.ok(s.impactSpeed>0,'collision should register an impact');
 assert.ok(maxSpringVelocity>0.0001,'impact should excite suspension springs');
 assert.ok(s.suspension.every(w=>Number.isFinite(w.velocity)&&Math.abs(w.velocity)<=2.8),'spring velocities remain bounded');
});


test('static instanced scenery skips redundant shadow casting while cars retain dynamic shadows',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/mesh\.castShadow=batch\.parent!==scene;mesh\.receiveShadow=true;mesh\.frustumCulled=true/);
 assert.match(main,/body\.castShadow=true/);
 assert.match(main,/tire\.castShadow=true/);
});


test('rail collision walls use continuous mitered joins at every route corner',async()=>{
 const {MAPS,buildTrackGeometry}=await import('../src/maps.js');
 for(const map of Object.values(MAPS)){
  const geometry=buildTrackGeometry(map);
  assert.equal(geometry.colliders.segments.length,map.route.length*2);
  for(const wall of geometry.colliders.segments){
   for(const value of Object.values(wall))assert.ok(Number.isFinite(value));
   assert.ok(Math.hypot(wall.x2-wall.x1,wall.z2-wall.z1)>0.1,'joined wall segments must not collapse');
  }
  const first=map.route[0],second=map.route[1],dx=second[0]-first[0],dz=second[1]-first[1],length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
  const car=new MacroDriftEngine();car.reset({x:first[0]+dx/length*5.5,z:first[1]+dz/length*5.5,yaw});
  assert.equal(car.step(1/60,{throttle:1},{colliders:geometry.colliders}).collisionCount,0,map.name+' start must remain clear');
 }
});

test('three selectable maps have unique routes, themes and valid closed-track geometry',async()=>{
  const {MAPS,buildTrackGeometry,isOnTrack}=await import('../src/maps.js');
  assert.deepEqual(Object.keys(MAPS),['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic']);
  const signatures=new Set();
  for(const map of Object.values(MAPS)){
    assert.ok(map.route.length>=8);
    signatures.add(JSON.stringify(map.route));
    const geometry=buildTrackGeometry(map);
    assert.equal(geometry.roads.length,map.route.length);
    assert.equal(geometry.rails.length,map.route.length*2);
    assert.equal(geometry.colliders.segments.length,map.route.length*2);
    assert.ok(isOnTrack(map.route[0][0],map.route[0][1],map),'start grid must be on the road');
    assert.equal(isOnTrack(600,600,map),false,'far tabletop corner must not be treated as track');
    for(const item of [...geometry.roads,...geometry.rails])for(const value of Object.values(item))assert.ok(Number.isFinite(value));
  }
  assert.equal(signatures.size,11,'each map must have a different route');
  for(const map of Object.values(MAPS)){const extent=Math.max(...map.route.flatMap(p=>p.map(Math.abs)));assert.ok(extent>=38,'every world should have a genuinely large footprint');assert.ok(typeof map.offroad==='string');
    for(const zone of map.specialZones||[])assert.ok(['varnished','notebook','eraser','sandpaper','blueprint','file','oak','cloth','honey','floorboard','cardboard','plastic','trainwood'].includes(zone.surface));}
});
test('map selection rebuilds world, route checkpoints, surface grip and race identity',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const html=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
  assert.match(main,/let activeMapId=playerPreferences\.map/);
  assert.match(main,/function selectMap\(id\)/);
  assert.match(main,/buildWorld\(\);resetRaceProgress\(\);resetCar\(\)/);
  assert.match(main,/routeCheckpoints=map\.route\.slice\(1\)/);
  assert.ok(main.includes('TRACK_COLLIDERS=openWorldLayout?{segments:[],circles:[]}:{...trackData.colliders'));
  assert.match(main,/isOnTrack\(x,z,map\)/);
  assert.match(main,/routeCheckpoints\.length/);
  for(const id of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'])assert.match(html,new RegExp('data-map="'+id+'"'));
  assert.match(html,/id="selectedMapName"/);
  assert.match(html,/id="selectedMapDescription"/);
  assert.match(main,/document\.querySelectorAll\('\[data-map\]'\)/);
  assert.match(main,/rivalDrivers\.length=0/);
});

test('new study, garage, breakfast and attic maps expose their signature surfaces',async()=>{
 const {MAPS}=await import('../src/maps.js');
 assert.deepEqual(MAPS.scholar.specialZones.map(z=>z.surface),['notebook','eraser']);
 assert.deepEqual(MAPS.mechanic.specialZones.map(z=>z.surface),['sandpaper','blueprint','file']);
 assert.deepEqual(MAPS.breakfast.specialZones.map(z=>z.surface),['cloth','honey','honey']);
 assert.deepEqual(MAPS.attic.specialZones.map(z=>z.surface),['cardboard','plastic','trainwood']);
 const {ENGINE_CONFIG}=await import('../src/engine.js');
 for(const surface of ['varnished','notebook','eraser','sandpaper','blueprint','file','oak','cloth','honey','floorboard','cardboard','plastic','trainwood'])assert.ok(ENGINE_CONFIG.surfaces[surface]>0,surface+' needs a grip coefficient');
});
test('map surface patches override base track grip at their tagged zones',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/const zone=map\.specialZones\?\.find/);
 assert.match(main,/zone\?\.surface\|\|\(isOnTrack/);
 assert.match(main,/patch\.userData\.surfaceType=zone\.surface/);
 assert.match(main,/function surfaceAt\(x,z\)/);
});

test('live track radar is rendered in the HUD with full route and race markers',async()=>{
 const [main,html,css]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 assert.match(html,/id="trackMap"/);
 assert.match(main,/function drawTrackMap\(\)/);
 assert.match(main,/map\.route\.forEach/);
 assert.match(main,/routeCheckpoints\[state\.checkpoint\]/);
 assert.match(main,/rival\.engine\.x,rival\.engine\.z/);
 assert.match(main,/engine\.x,engine\.z/);
 assert.match(main,/drawTrackMap\(\)/);
 assert.match(css,/\.track-map\{/);
});

test('manual recovery projects the live car position onto the nearest route segment',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/function recoverCar\(\)/);
 
 assert.match(main,/placeCarAt\(pose\.x,pose\.z,pose\.yaw\)/);
 assert.match(main,/clearHeldControls\(\);recoverCar\(\)/);
 assert.doesNotMatch(main.slice(main.indexOf("function recoverCar"),main.indexOf("function formatTime")),/state\.lap\s*=|state\.checkpoint\s*=0|state\.raceTime\s*=/);
});

test('collision feedback reacts only to new impacts and decays without timers',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../style.css',import.meta.url),'utf8');
 assert.match(main,/const newImpacts=Math\.max\(0,sim\.collisionCount-lastImpactCount\)/);
 assert.match(main,/if\(newImpacts>0&&sim\.lastImpact>\.65\)/);
 assert.match(main,/playImpact\(sim\.lastImpact\)/);
 assert.match(main,/impactShake\*=Math\.exp\(-10\*dt\)/);
 assert.match(main,/impactFlash\*=Math\.exp\(-12\*dt\)/);
 assert.match(main,/chaseDirector\?\.triggerBump\(/);
 assert.match(main,/cockpitDirector\?\.triggerImpact\(/);
 assert.match(css,/\.hud::after/);
 assert.match(css,/var\(--impact-flash,0\)/);
});


test('domino obstacle chains are not spawned on playable routes',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('sceneryPlacement=false'));
 assert.ok(!main.includes('buildDominoChain();'));
 assert.ok(main.includes('function sceneryOverlapsDriveLine(x,z,w,d)'));
});

test('camera uses immersive full-scale chase framing with speed-responsive perspective',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/new THREE\.PerspectiveCamera\(68,/);
 assert.match(main,/camera\.position\.set\(START_POS\.x,5\.4,START_POS\.z\+10\.5\)/);
 assert.match(main,/new DynamicChaseCamera\(camera\)/);
 assert.match(main,/chaseDirector\.update\(dt,cs\)/);
 assert.match(main,/camera\.updateProjectionMatrix\(\)/);
 assert.match(main,/chaseDirector\.update\(dt,cs\)/);
});


test('race launch countdown holds vehicle physics and race timer until GO',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const html=await readFile(new URL('../classic-race.html',import.meta.url),'utf8');
 assert.match(main,/let raceCountdown=0,raceGoTimer=0/);
 assert.match(main,/raceCountdown=activeGameMode==='race'\?3:0;raceGoTimer=0/);
 assert.match(main,/countdown\.classList\.remove\('hidden'\)/);
 const frame=main.slice(main.indexOf('function frame()'),main.indexOf('async function init()'));
 assert.ok(frame.indexOf('if(raceCountdown>0)')<frame.indexOf('engine.step(dt'));
 assert.match(frame,/raceGoTimer=\.85/);
 assert.match(frame,/raceCountdown'\)\.classList\.add\('hidden'\)/);
 assert.match(frame,/state\.raceTime\+=dt/);
 assert.ok(html.includes('<div id="raceCountdown" class="race-countdown hidden" role="status" aria-live="assertive">3</div>'));
});


test('route progress can never leak map-specific checkpoint counts into race contract',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const update=main.slice(main.indexOf('function updateRace()'),main.indexOf('function blackWhite()'));
 assert.match(update,/state\.checkpoint=Math\.min\(3,/);
 assert.doesNotMatch(update,/state\.checkpoint\+\+/);
 assert.doesNotMatch(update,/state\.lap\+\+/);
 assert.match(update,/routeProgressIndex>=routeCheckpoints\.length/);
});


test('obstacle impacts reduce momentum, add light damage and preserve drive-away momentum',()=>{
 const e=new MacroDriftEngine();e.reset({x:0,z:0,yaw:-Math.PI/2});
 const wall={x1:-1.1,z1:-2,x2:-1.1,z2:2,radius:.06};
 let before,after,impactFrame=null,preImpactSpeed=0;
 for(let i=0;i<8;i++)before=e.step(1/60,{throttle:1},{colliders:{segments:[],circles:[]}});
 for(let i=0;i<120;i++){const prior=e.snapshot();after=e.step(1/60,{throttle:1,steer:.28},{colliders:{segments:[wall],circles:[]}});if(!impactFrame&&after.collisionCount>prior.collisionCount){impactFrame=after;preImpactSpeed=prior.speed;}}
 assert.ok(after.collisionCount>0,'obstacle collision should register');
 assert.ok(after.damage>0&&after.damage<=.45,'collision should add bounded light vehicle damage');
 assert.ok(after.speed>0.5,'the car should retain or regain momentum rather than remain pinned');
 assert.ok(impactFrame&&impactFrame.speed<preImpactSpeed,'impact should take away some momentum');
 assert.ok(Math.abs(impactFrame.vz)>.05,'a head-on impact should create a controlled sideways escape component');
 assert.ok(Number.isFinite(after.damage));
});

test('collision tuning preserves a soft rebound and does not alter the established chase camera',async()=>{
 const engine=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(engine,/wallRestitution:\.22, collisionFriction:\.82/);
 assert.match(engine,/this\.damage=clamp\(this\.damage\+Math\.min\(\.08,impact\*\.012\),0,\.45\)/);
 assert.match(engine,/1-this\.damage\*\.1/);
 assert.match(engine,/const escapeImpulse=Math\.min\(\.85,impact\*\.24\)/);
 assert.match(engine,/this\.yaw-=escapeSign\*Math\.min\(\.22,impact\*\.075\)/);
 assert.match(main,/new DynamicChaseCamera\(camera\)/);
});


test('garage exposes four selectable vehicles and the selected shell uses modular chassis groups',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 for(const id of ['timeAttack','outlaw','kei','jdm']){assert.ok(main.includes(id+'{')||main.includes(id+':{'),id+' vehicle spec must exist');assert.ok(html.includes('data-vehicle="'+id+'"'),id+' must be selectable in the garage');}
 assert.match(main,/function selectVehicle\(id\)/);
 assert.match(main,/car=makeCar\(selectedVehicleId\)/);
 for(const group of ['chassisRoot','bodywork','aero','engineBay','exhausts','windupKey'])assert.ok(main.includes("name='"+group+"'"),group+' must be a named modular child group');
 assert.match(main,/group\.userData\.vehicleId=vehicleId/);
 assert.match(main,/windupKey=keyRig/);
 assert.match(main,/new DynamicChaseCamera\(camera\)/);
});

test('four adaptive gameplay cameras remain selectable by number keys and C',async()=>{
 const [main,html,css,chase,cinema,action]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../style.css',import.meta.url),'utf8'),readFile(new URL('../src/dynamicChaseCamera.js',import.meta.url),'utf8'),readFile(new URL('../src/adaptiveCinematicCamera.js',import.meta.url),'utf8'),readFile(new URL('../src/adaptiveActionCamera.js',import.meta.url),'utf8')]);
 for(const mode of ['chase','cockpit','cinema','action'])assert.ok(main.includes("'"+mode+"'"),mode+' camera mode must exist');
 assert.match(main,/k==='1'\|\|k==='2'\|\|k==='3'\|\|k==='4'/);assert.match(main,/k==='c'/);
 assert.match(main,/cockpitDirector\.update\(dt,cs\)/);assert.match(main,/obstacles:cameraOccluders/);
 for(const mode of ['chase','cockpit','cinema','action'])assert.ok(html.includes('data-race-camera="'+mode+'"'));
 assert.match(main,/new AdaptiveCinematicCamera\(camera\)/);assert.match(main,/new AdaptiveActionCamera\(camera\)/);
 assert.match(main,/new DynamicChaseCamera\(camera\)/);assert.match(main,/new CockpitPOVCamera\(camera\)/);
 assert.match(css,/\.race-camera-switcher/);assert.match(chase,/baseDistance:8\.2,baseHeight:3\.25/);
 assert.match(cinema,/intersectObjects\(obstacles,true\)/);assert.match(action,/intersectObjects\(obstacles,true\)/);
});

test('engine traction management is progressive, drift-aware and thermally responsive',async()=>{
 const source=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
 assert.match(source,/tractionControlSlipThreshold/);
 assert.match(source,/tractionControlCut/);
 assert.match(source,/this\.tractionControl&&!this\.drifting/);
 assert.match(source,/this\.engineLoad\*\.06/);
 assert.match(source,/tractionControlCut:this\.tractionControlCut/);
 const {MacroDriftEngine}=await import('../src/engine.js');
 const car=new MacroDriftEngine();let s;for(let i=0;i<240;i++)s=car.step(1/60,{throttle:1,steer:.7});
 assert.ok(Number.isFinite(s.tractionControlCut)&&s.tractionControlCut>=0&&s.tractionControlCut<=car.config.tractionControlStrength);
 assert.ok(s.engineTemperature>0);
});
test('QA autonomous route driver exercises every map without touching a live player engine',async()=>{
 const {runWorldDriveQa}=await import('../src/worldDriveQa.js');
 const report=runWorldDriveQa({stepsPerMap:480000});
 console.log('WORLD_DRIVE_ROUTE_RESULTS '+JSON.stringify(report.results));
 console.log('WORLD_DRIVE_ROUTE_REPORT '+JSON.stringify(report));
 assert.equal(report.mapsTested,11);
 assert.equal(report.results.length,11);
 assert.equal(report.failed,0,JSON.stringify(report.results));
 for(const map of report.results){
  assert.equal(map.completed,true,map.map+' did not complete its full route: '+JSON.stringify(map));
  assert.equal(map.waypointsVisited,map.waypointsTotal,map.map+' missed route waypoints');
  assert.ok(map.simulatedMs>0&&map.simulatedMs<=8000000,map.map+' has invalid simulated duration');
  assert.equal(map.nonFinite,false,map.map+' produced invalid physics');
  assert.ok(map.collisions<=80,map.map+' exceeded the rail-contact budget: '+JSON.stringify(map));
 }
});




test('surface grip QA verifies material-specific tyre grip and finite transitions',async()=>{
 const {runSurfaceGripQa}=await import('../src/worldDriveQa.js');
 const report=runSurfaceGripQa();
 assert.equal(report.finite,true,JSON.stringify(report.samples));
 assert.equal(report.ordered,true,JSON.stringify(report.samples));
 assert.equal(report.passed,true);
 assert.deepEqual(report.samples.map(s=>s.surface),['sandpaper','rubber','asphalt','paper','metal','honey']);
});

test('route recovery returns finite recovery poses for off-route probes on all maps',async()=>{
 const {runRecoveryQa}=await import('../src/worldDriveQa.js');
 const report=runRecoveryQa();
 assert.equal(report.mapsTested,11);
 assert.equal(report.failed,0,JSON.stringify(report.results.filter(x=>!x.valid)));
});

test('engine module uses valid line breaks and autonomous QA runs vehicle stress scenarios',async()=>{
 const source=await readFile(new URL('../src/engine.js',import.meta.url),'utf8');
 assert.equal(source.includes('\\\\n  tractionControlSlipThreshold'),false);
 const {runVehicleStressQa}=await import('../src/worldDriveQa.js');
 const report=runVehicleStressQa({frames:240});
 assert.equal(report.scenarios.length,5);
 assert.ok(report.scenarios.every(s=>s.finite),JSON.stringify(report.scenarios));
 assert.ok(report.scenarios.find(s=>s.name==='forward_acceleration').maxSpeed>.5);
 assert.ok(report.scenarios.find(s=>s.name==='service_braking').speedAfter<report.scenarios.find(s=>s.name==='service_braking').speedBefore);
 assert.ok(report.scenarios.find(s=>s.name==='handbrake_drift').driftFrames>0);
});

test('in-game world-drive audit uses the same full-lap budget as the route regression suite',async()=>{
 const source=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 assert.match(source,/runWorldDriveAudit\(\{stepsPerMap=480000\}=\{\}\)/);
 assert.match(source,/runWorldDriveQa\(\{stepsPerMap\}\)/);
 assert.doesNotMatch(source,/runWorldDriveQa\(\{stepsPerMap:9000\}\)/);
});
test('SimBot has a full game brief, feature matrix and isolated world-driving route tests',async()=>{
 const source=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 assert.match(source,/const GAME_BRIEF=/);
 assert.match(source,/runWorldDriveQa/);
 assert.match(source,/auditFeatureMatrix/);
 assert.match(source,/world_drive_routes/);
 assert.match(source,/never let QA commandeer the live player car/);
});
test('PBR material pipeline provides shared procedural maps for paint, carbon, rubber, metal and track surfaces',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 for(const kind of ['carbon','rubber','brushed','wood','asphalt','paper','paint'])assert.ok(source.includes("'"+kind+"'"),'missing '+kind+' texture family');
 assert.match(source,/new THREE\.CanvasTexture\(canvas\)/);
 assert.match(source,/roughnessMap:kind==='paint'\|\|kind==='rubber'\?map:null/);
 assert.match(source,/clearcoat:spec\.clearcoat/);
 assert.match(source,/clearcoatRoughness:spec\.coatRoughness/);
 assert.match(source,/new THREE\.MeshPhysicalMaterial\(\{color:spec\.body/);
 assert.match(source,/bumpScale:\.045/);
});

test('player vehicle geometry includes opticals, panel seams, side glass, cabin and brake hardware',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 for(const feature of ['headlamp','tailLamp','sideWindow','quarter','steering','brakeCaliper','rotorHat','sidewall'])assert.ok(source.includes(feature),'missing '+feature+' geometry');
 assert.match(source,/new THREE\.TorusGeometry\(vehicleId==='outlaw'\?\.255:\.23/);
 assert.match(source,/new THREE\.CylinderGeometry\(\.205,\.205,\.035,32\)/);
 assert.match(source,/new DynamicChaseCamera\(camera\)/);
});

test('boost is tap-activated, persists after pointer release, and reports charge readiness',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 assert.match(main,/\$\('boostBtn'\)\.addEventListener\('click',\(\)=>\{if\(state\.charge<5\)/);
 assert.match(main,/state\.boostRequested=true/);
 assert.match(main,/boost:state\.boostRequested/);
 assert.match(main,/sim\.boostCharge<=0&&!sim\.boostActive/);
 assert.match(main,/BOOST \$\{Math\.round\(state\.charge\)\}%/);
 assert.match(html,/id="boostFill"/);
 assert.match(html,/id="boostBtn"/);
 assert.doesNotMatch(main,/hold\('boostBtn'/);
});
test('race launch action stays outside tab-specific views and works from map selection',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../classic-race.html',import.meta.url),'utf8')
 ]);
 const launch=html.indexOf('id="startRaceBtn"');
 const nav=html.indexOf('aria-label="Pre-race sections"');
 const maps=html.indexOf('data-menu-view="maps"');
 const garage=html.indexOf('data-menu-view="garage"');
 assert.ok(launch>nav&&launch<maps,'race launch must sit after tabs and before all tab panels');
 assert.ok(garage>launch,'garage tab follows the always-visible launch action');
 assert.match(main,/\$\('startRaceBtn'\)\.addEventListener\('click',\(\)=>\{buildWorld\(\);resetRaceProgress\(\);resetCar\(\);startGame\(\);\}\)/);
});


test('gesture HUD keeps required compatibility IDs inert while hiding old pedal controls',async()=>{
 const [html,css,main]=await Promise.all([readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../style.css',import.meta.url),'utf8'),readFile(new URL('../src/main.js',import.meta.url),'utf8')]);
 assert.match(html,/id="accelerator" class="gesture-compat-hitbox"[^>]*inert/);
 assert.match(html,/id="brakePedal" class="gesture-compat-hitbox"[^>]*inert/);
 assert.match(html,/id="reverseBtn"/);
 assert.ok(css.includes('#hud.gesture-driving .drive-controls{display:none!important'));
 assert.ok(main.includes('rightDriftGesture={active:drift>.12,drift}'));
 assert.ok(main.includes("reverseButton?.addEventListener('click'"));
});
test('downward left-zone drag and R key supply reverse throttle',async()=>{
 const [main,controls]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/inputControls.js',import.meta.url),'utf8')]);
 assert.ok(main.includes('rightDriftGesture={active:drift>.12,drift}'));
 assert.ok(controls.includes("reverseByKey=keys.has('r')"));
 assert.ok(controls.includes('reverseByStick=Boolean(leftJoystick.reverse)'));
 assert.ok(main.includes('state.reverse=controls.reverse'));
});
test('steering sensitivity is adjustable and applied to every driving input path',async()=>{
 const [main,html]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../index.html',import.meta.url),'utf8')]);
 assert.ok(html.includes('id="steeringSensitivity" type="range" min="0.35" max="1"'));
 assert.ok(main.includes('steer:state.steer*steeringSensitivity'));
 assert.ok(main.includes('steeringSensitivity=THREE.MathUtils.clamp(Number(sensitivity.value)||.78,.35,1)'));
});
test('in-race menu exposes map, garage, modifications, settings and camera choices without replacing the game',async()=>{
 const [html,main]=await Promise.all([readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../src/main.js',import.meta.url),'utf8')]);
 assert.ok(html.includes('id="menuBtn"'));assert.ok(html.includes('id="menuResumeBtn"'));
 for(const tab of ['maps','garage','mods','settings'])assert.ok(html.includes('data-menu-view="'+tab+'"'));
 for(const mode of ['chase','cockpit','cinema','action'])assert.ok(html.includes('data-race-camera="'+mode+'"'));
 assert.ok(main.includes("$('menuBtn').addEventListener('click'"));
 assert.ok(main.includes("$('menuResumeBtn').addEventListener('click'"));
 assert.ok(main.includes('if(!MAPS[id])return'));
});

test('downward left joystick selects reverse and drives backwards',async()=>{
 const [main,engine]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/engine.js',import.meta.url),'utf8')]);
 assert.ok(main.includes('rightDriftGesture={active:drift>.12,drift}'));
 assert.ok(main.includes('state.reverse=controls.reverse'));
 assert.ok(main.includes('state.throttle=controls.throttle'));
 assert.ok(engine.includes('const driveDirection=this.reverse?-1:1'));
 const {gestureDriveInput,composeGestureControls}=await import('../src/inputControls.js');
 const input=composeGestureControls({leftJoystick:{throttle:.8,brake:0,reverse:true,steer:0}});
 assert.equal(input.reverse,true);
 const car=new MacroDriftEngine();car.reset({x:0,z:0,yaw:0});
 let result;
 for(let i=0;i<180;i++)result=car.step(1/60,{throttle:input.throttle,reverse:input.reverse});
 assert.ok(result.vz<-.1,'downward gesture must create backward velocity');
 assert.ok(result.z<0,'downward gesture must move the car backwards');
 assert.ok(result.speed<=4.5,'reverse speed must remain bounded');
 const forward=new MacroDriftEngine();forward.reset({x:0,z:0,yaw:0});
 for(let i=0;i<180;i++)result=forward.step(1/60,{throttle:.85});
 assert.ok(result.vz>0,'upward gesture must leave forward drive available');
});
test('gesture input aggregation keeps left-zone acceleration when the independent handbrake pointer releases',async()=>{
 const {composeGestureControls}=await import('../src/inputControls.js');
 const leftJoystick={throttle:.72,brake:0,reverse:false,steer:0};
 const held=composeGestureControls({leftJoystick,handbrakeHeld:true});
 const released=composeGestureControls({leftJoystick,handbrakeHeld:false});
 assert.equal(held.throttle,.72);
 assert.equal(released.throttle,.72,'handbrake release must not clear left gesture throttle');
 assert.equal(held.handbrake,true);
 assert.equal(released.handbrake,false);
});
test('gesture compatibility IDs are inert, offscreen and still satisfy the QA hitbox contract',async()=>{
 const [html,css,expectations]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8'),
  import('../src/qaExpectations.js')
 ]);
 for(const id of expectations.GAME_EXPECTATIONS.controls.requiredIds)assert.ok(html.includes('id="'+id+'"'),'missing required QA id '+id);
 assert.match(html,/<span id="accelerator" class="gesture-compat-hitbox"[^>]*inert/);
 assert.match(html,/<span id="brakePedal" class="gesture-compat-hitbox"[^>]*inert/);
 assert.match(css,/\.gesture-compat-hitbox[\s\S]*?width:24px!important;height:24px!important/);
 assert.match(css,/pointer-events:none!important/);
});


test('gesture throttle and steering respond over shorter thumb travel',async()=>{
 const {gestureDriveInput,gestureSteerInput}=await import('../src/inputControls.js');
 assert.ok(gestureDriveInput(100,88).throttle>.3,'12px upward drag should produce useful throttle');
 assert.ok(gestureDriveInput(100,66).throttle>.95,'34px upward drag should reach near-full throttle');
 assert.ok(gestureSteerInput(100,112)>.25,'12px steering drag should produce a clear turn');
 assert.ok(gestureSteerInput(100,124)>.6,'24px steering drag should produce strong steering');
 assert.equal(gestureSteerInput(100,100),0,'resting thumb should not steer');
 assert.ok(gestureSteerInput(100,76)<0&&gestureSteerInput(100,124)>0,'rightward gesture direction must remain rightward');
});

test('countersteering remains player-directed during a handbrake drift',()=>{
 const left=new MacroDriftEngine(),right=new MacroDriftEngine();
 for(let i=0;i<180;i++){left.step(1/60,{throttle:1,steer:-.55,handbrake:true});right.step(1/60,{throttle:1,steer:.55,handbrake:true});}
 assert.ok(left.snapshot().yaw>right.snapshot().yaw,'opposite steering inputs must continue producing opposite yaw responses in a drift');
 assert.ok(left.snapshot().drifting&&right.snapshot().drifting,'both cases must be genuine handbrake drifts');
});

test('short thumb movements produce responsive continuous drive and steering without reversing steering polarity',async()=>{
 const {gestureDriveInput,gestureSteerInput}=await import('../src/inputControls.js');
 assert.ok(gestureDriveInput(100,88).throttle>.3,'12px upward drag should already deliver useful throttle');
 assert.ok(gestureDriveInput(100,66).throttle>.95,'34px upward drag should reach full throttle');
 assert.ok(gestureSteerInput(100,112)>.25,'12px right drag should deliver useful steering');
 assert.ok(gestureSteerInput(100,124)>.6,'24px right drag should deliver strong steering');
 assert.ok(gestureSteerInput(100,76)<0,'left thumb motion must remain left steering');
 assert.ok(gestureSteerInput(100,124)>0,'right thumb motion must remain right steering');
});

test('vehicle body uses continuous lofted shells with smooth computed normals',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/function createLoftedShell\(sections,radialSegments=16\)/);
 assert.match(source,/geometry\.computeVertexNormals\(\)/);
 assert.match(source,/addLoftedShell\(bodywork,[\s\S]*?'sculpted-stamped-body'/);
 assert.match(source,/'sculpted-cabin-roof'/);
});

test('four garage cars use distinct lofted body and cabin profiles with formed wheel arches',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/function vehicleShellProfile\(vehicleId\)/);
 for(const id of ['timeAttack','outlaw','kei','jdm'])assert.ok(source.includes(id+':{'), 'missing unique profile '+id);
 assert.match(source,/addLoftedShell\(bodywork,shellProfile\.body,paint,'sculpted-stamped-body'\)/);
 assert.match(source,/addLoftedShell\(bodywork,shellProfile\.cabin,roof,'sculpted-cabin-roof'\)/);
 assert.match(source,/function addWheelArchTrim\(parent,material\)/);
 assert.match(source,/new THREE\.TubeGeometry\(curve,24,\.022,7,false\)/);
 assert.match(source,/arch\.name='formed-wheel-arch-lip'/);
 assert.match(source,/wheel\.position\.set\(x,\.31,z\)/,'wheel and body profile pivots remain on the established chassis dimensions');
});

test('track surfacing adds visible centre dashes, edge rumble markers and reflectors without touching physics',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/Stage 4: miniature track surfacing/);
 assert.match(source,/const stripeMat=mat\(/);
 assert.match(source,/addBox\(scene,\.075,\.012,1\.65,stripeMat/);
 assert.match(source,/addBox\(scene,\.11,\.026,\.58,edgeMat/);
 assert.match(source,/new THREE\.BoxGeometry\(\.16,\.035,\.22\),reflectorMat/);
 assert.match(source,/for\(const road of trackData\.roads\)/);
 assert.match(source,/visual-only static batches; they do not alter collision or grip/);
});


test('tyre skid trails emit only for sustained high-speed player drifts',()=>{
  const drifting={drifting:true,speed:8,slipAngle:.24,yaw:.4};
  assert.equal(shouldEmitSkidMarks(drifting,.1),true);
  assert.equal(shouldEmitSkidMarks(drifting,.04),false);
  assert.equal(shouldEmitSkidMarks({...drifting,drifting:false},.2),false);
  assert.equal(shouldEmitSkidMarks({...drifting,speed:2},.2),false);
  assert.equal(shouldEmitSkidMarks({...drifting,slipAngle:.04},.2),false);
});

test('skid trails use a bounded instanced visual pool and never alter player inputs or physics',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  assert.match(main,/new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(1,1,1\),skidRubber,skidMarkCapacity\)/);
  assert.match(main,/skidMarkCapacity=600/);assert.match(main,/skidMarkMesh\.setMatrixAt\(skidMarkIndex/);
  assert.match(main,/shouldEmitSkidMarks\(sim,skidMarkClock\)/);
  assert.match(main,/for\(const side of \[-1,1\]\)/);
});


test('manual recovery finds the nearest route segment even before a checkpoint',()=>{
  const route=[[0,0],[10,0],[10,10]];
  const pose=nearestRouteRecoveryPose(route,4,1,2);
  assert.ok(pose);near(pose.x,2,1e-9);near(pose.z,0,1e-9);near(pose.yaw,Math.PI/2,1e-9);
  near(pose.distance,1,1e-9);
});

test('manual recovery chooses the closest segment on a bend and handles invalid routes',()=>{
  const route=[[0,0],[10,0],[10,10]];
  const pose=nearestRouteRecoveryPose(route,9,7,2);
  assert.ok(pose);near(pose.x,10,1e-9);near(pose.z,5,1e-9);near(pose.yaw,0,1e-9);
  assert.equal(nearestRouteRecoveryPose([],0,0),null);
  assert.equal(nearestRouteRecoveryPose([[1,1]],0,0),null);
  assert.equal(nearestRouteRecoveryPose(route,NaN,0),null);
});

test('RECOVER uses live vehicle position instead of checkpoint progress',async()=>{
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  const block=main.slice(main.indexOf('function recoverCar(){'),main.indexOf('function formatTime',main.indexOf('function recoverCar(){')));
  assert.match(block,/nearestRouteRecoveryPose\(MAPS\[activeMapId\]\.route,engine\.x,engine\.z,2\.8\)/);
  assert.doesNotMatch(block,/routeProgressIndex/);
});

import { loadPlayerPreferences, savePlayerPreferences, resetPlayerPreferences } from '../src/playerPreferences.js';

test('player preferences persist valid selections and safely reject corrupt storage',()=>{
  const data=new Map(),storage={getItem:key=>data.get(key)||null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
  const saved=savePlayerPreferences({map:'attic',vehicle:'jdm',camera:'action',sound:false,gameMode:'race',steeringMode:'tilt',steeringSensitivity:.92},storage);
  assert.deepEqual(saved,{map:'attic',vehicle:'jdm',camera:'action',sound:false,gameMode:'race',steeringMode:'tilt',steeringSensitivity:.92});
  assert.deepEqual(loadPlayerPreferences(storage),saved);
  data.set('macro-drift.player-preferences.v1','{broken');
  assert.deepEqual(loadPlayerPreferences(storage),{map:'desk',vehicle:'timeAttack',camera:'chase',sound:true,gameMode:'openWorld',steeringMode:'touch',steeringSensitivity:.78});
});

test('player preferences clamp sensitivity and reject unknown map, car and camera ids',()=>{
  const data=new Map(),storage={getItem:key=>data.get(key)||null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
  const value=savePlayerPreferences({map:'not-a-map',vehicle:'not-a-car',camera:'not-a-camera',steeringSensitivity:9},storage);
  assert.equal(value.map,'desk');assert.equal(value.vehicle,'timeAttack');assert.equal(value.camera,'chase');assert.equal(value.steeringSensitivity,1);
  assert.deepEqual(resetPlayerPreferences(storage),{map:'desk',vehicle:'timeAttack',camera:'chase',sound:true,gameMode:'openWorld',steeringMode:'touch',steeringSensitivity:.78});
  assert.deepEqual(loadPlayerPreferences(storage),{map:'desk',vehicle:'timeAttack',camera:'chase',sound:true,gameMode:'openWorld',steeringMode:'touch',steeringSensitivity:.78});
});


test('race HUD exposes live lap, timer, checkpoint and final-lap state without fabricated position data',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  for(const id of ['raceStageName','raceLap','raceTimer','raceCheckpoint','raceFinalLap'])assert.match(html,new RegExp('id="'+id+'"'));
  assert.ok(main.includes("lap.textContent=Math.min(state.lap,3)+' / 3'"));
  assert.ok(main.includes('timer.textContent=formatTime(state.raceTime)'));
  assert.ok(main.includes("checkpoint.textContent=activeGameMode==='openWorld'?'—':Math.min(state.checkpoint,3)+' / 3'"));
  assert.ok(main.includes("finalLap.classList.toggle('hidden',state.lap!==3||state.finished)"));
});


test('pause panel exposes race context and working settings and garage actions',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
  for(const id of ['pauseTrackName','pauseLap','pauseRaceTime','pauseSettingsBtn','pauseGarageBtn'])assert.match(html,new RegExp('id="'+id+'"'));
  assert.match(html,/aria-label="Race paused"/);
  assert.ok(main.includes("pauseSettingsBtn').addEventListener('click'"));
  assert.ok(main.includes("showMenuTab('settings')"));
  assert.ok(main.includes("pauseGarageBtn').addEventListener('click'"));
  assert.ok(main.includes("timer.textContent=formatTime(state.raceTime)"));
});

test('garage cards show each chassis paint identity and selected vehicle heading stays in sync',async()=>{
 const [html,main,css]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 for(const id of ['timeAttack','outlaw','kei','jdm']){
  assert.match(html,new RegExp('data-vehicle="'+id+'"'));
  assert.match(html,new RegExp('swatch-'+id));
  assert.match(css,new RegExp('\\.swatch-'+id+'\\{--swatch-body:'));
 }
 assert.match(html,/id="selectedVehicleHeading"/);
 assert.match(html,/class="selected-vehicle" aria-live="polite"/);
 const select=main.slice(main.indexOf('function selectVehicle(id)'),main.indexOf('function selectMap(id)'));
 assert.ok(select.includes("$('selectedVehicleHeading').textContent=spec.name"));
 assert.match(select,/replaceLiveVehicle()/);
 assert.ok(select.includes('savedVehicleBuilds[selectedVehicleId]'));
});

test('garage showroom uses a non-colliding physical turntable and frames the selected car in both garage views',async()=>{
 const [main,html]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../index.html',import.meta.url),'utf8')
 ]);
 assert.match(main,/function createGarageDisplayRig\(\)/);
 assert.match(main,/garage-display-platform/);
 assert.match(main,/garage-turntable-ring/);
 assert.match(main,/garageDisplayRig\.visible=studioOpen\|\|garageTabOpen/);
 assert.ok(main.includes('if(garageTurntable?.visible)garageTurntable.rotation.y+=dt*.22'));
 assert.match(main,/if\(studioOpen\|\|garageTabOpen\)/);
 assert.match(main,/camera\.position\.lerp\(car\.position\.clone\(\)\.add\(heroOffset\)/);
 assert.match(html,/id="garageSpecTitle"/);
 assert.match(main,/title\.textContent=spec\.name/);
});

test('showroom three-point lighting is isolated to the garage display rig',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=main.indexOf('function createGarageDisplayRig()');
 const end=main.indexOf('function buildWorld()',start);
 const rig=main.slice(start,end);
 assert.equal((rig.match(/new THREE\.SpotLight\(/g)||[]).length,3);
 assert.match(rig,/new THREE\.PointLight\(/);
 assert.match(rig,/rig\.add\(keyLight\)/);
 assert.match(rig,/rig\.add\(fillLight\)/);
 assert.match(rig,/rig\.add\(rimLight\)/);
 assert.match(rig,/rig\.visible=false/);
 assert.match(main,/garageDisplayRig\.visible=studioOpen\|\|garageTabOpen/);
});

test('four garage cars use distinct automotive clearcoat, satin and metallic finishes',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/clearcoat:1,coatRoughness:\.14/);
 assert.match(main,/clearcoat:\.28,coatRoughness:\.42/);
 assert.match(main,/clearcoat:\.94,coatRoughness:\.17/);
 assert.match(main,/clearcoat:1,coatRoughness:\.12/);
 assert.match(main,/new THREE\.MeshPhysicalMaterial\(\{color:spec\.body/);
 assert.match(main,/roughnessMap:getSurfaceMaps\(\)\.paint/);
 assert.match(main,/ior:1\.48/);
 assert.match(main,/new THREE\.MeshPhysicalMaterial\(\{color:spec\.wheel/);
 assert.match(main,/const wheel=new THREE\.Group\(\);wheel\.name=/);
});

test('vehicle wheels include instanced moulded tread, six lug nuts and drilled rotor vents',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(\.112,\.018,\.038\),rubber,32\)/);
 assert.match(main,/new THREE\.InstancedMesh\(new THREE\.CylinderGeometry\(\.012,\.012,\.012,6\),brass,6\)/);
 assert.match(main,/new THREE\.InstancedMesh\(new THREE\.CylinderGeometry\(\.009,\.009,\.006,8\),rubberTrim,10\)/);
 assert.match(main,/moulded-tyre-tread/);
 assert.match(main,/six-wheel-lug-nuts/);
 assert.match(main,/drilled-brake-rotor-vents/);
 assert.match(main,/wheels\.push\(\{mesh:wheel,front:z>0,brakeGlow,brakeHeat:0\}\)/);
});

test('all four player-car wheels carry a machined rim lip on the live wheel pivot',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/new THREE\.TorusGeometry\(\.198,\.009,6,40\),wheelMetal\)/);
 assert.match(main,/rimLip\.rotation\.y=Math\.PI\/2/);
 assert.match(main,/rimLip\.position\.x=outerSide\*\.132/);
 assert.match(main,/rimLip\.name='machined-rim-lip';wheel\.add\(rimLip\)/);
 assert.match(main,/wheels\.push\(\{mesh:wheel,front:z>0,brakeGlow,brakeHeat:0\}\)/);
});

test('all wheel spoke styles use instancing instead of one draw call per spoke',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(\.035,\.12,\.12\),wheelMetal,12\)/);
 assert.match(main,/new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(\.035,\.2,\.045\),wheelMetal,spokes\)/);
 assert.match(main,/instanced-turbofan-blades/);
 assert.match(main,/instanced-alloy-spokes/);
 assert.doesNotMatch(main,/for\(let i=0;i<12;i\+\+\)\{const blade=metalMesh/);
});

test('four-car wheel faces include a pivot-mounted centre cap, retaining ring and hub badge',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('new THREE.CylinderGeometry(.049,.049,.018,24),wheelMetal'));
 assert.ok(main.includes('hubCap.rotation.z=Math.PI/2'));
 assert.ok(main.includes('hubCap.position.x=outerSide*.148'));
 assert.ok(main.includes('new THREE.TorusGeometry(.048,.0035,6,32),wheelMetal'));
 assert.ok(main.includes("hubRetainingRing.name='hub-retaining-ring';wheel.add(hubRetainingRing)"));
 assert.ok(main.includes("hubBadge.name='hub-centre-badge';wheel.add(hubBadge)"));
});

test('driving feedback includes RPM-linked synthesized engine audio and slip-triggered pooled tyre smoke',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('function startEngineAudio()'));
 assert.ok(main.includes('drivingAudio.update(engine.snapshot(),state.started)'));
 assert.ok(main.includes('const drivingAudio=new DrivingAudioEngine()'));
 assert.ok(main.includes('function createDriftSmoke()'));
 assert.ok(main.includes("points.name='pooled-drift-tyre-smoke'"));
 assert.ok(main.includes('function updateDriftSmoke(dt,sim)'));
 assert.ok(main.includes('slip>.16'));
 assert.ok(main.includes('updateDriftSmoke(dt,sim)'));
 assert.ok(main.includes('startEngineAudio();'));
});

test('boost and gear changes produce paired exhaust flame visuals and shift-pop feedback',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes("flame.name='boost-exhaust-flame'"));
 assert.ok(main.includes("core.name='exhaust-flame-core'"));
 assert.ok(main.includes('group.userData.exhaustFlames=exhaustFlames'));
 assert.ok(main.includes('drivingAudio.playImpact(intensity)'));
 assert.ok(main.includes('function updateExhaustEffects(dt,sim)'));
 assert.ok(main.includes('state.boostActive||exhaustShiftPulse>0'));
 assert.ok(main.includes('updateExhaustEffects(dt,sim)'));
});

test('brake rotor heat glow responds to service braking and rear handbrake only',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes("brakeGlow.name='heat-responsive-brake-ring'"));
 assert.ok(main.includes('brakeHeat:0'));
 assert.ok(main.includes('const braking=state.brake||(state.handbrake&&!entry.front)'));
 assert.ok(main.includes('entry.brakeHeat=THREE.MathUtils.clamp'));
 assert.ok(main.includes('entry.brakeGlow.material.emissiveIntensity=entry.brakeHeat*2.6'));
});

test('brake lamps brighten from service brake and handbrake input',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('group.userData.tailLampMaterial=tailLamp'));
 assert.ok(main.includes('car.userData.tailLampMaterial.emissiveIntensity=state.brake?2.1:state.handbrake?1.45:.28'));
});

test('player drive controls provide a left joystick and independent right-thumb steering',async()=>{
 const [main,html,contract,bot]=await Promise.all([
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../src/qaExpectations.js',import.meta.url),'utf8'),
  readFile(new URL('../src/simBot.js',import.meta.url),'utf8')
 ]);
 assert.match(html,/id="leftDriveStick"/);assert.match(html,/id="leftDriveKnob"/);
 assert.match(main,/driveStickPointer/);assert.match(main,/rightDriftGesture=\{active:drift>.12,drift\}/);
 assert.match(contract,/forbidJoystickUi:false/);assert.match(bot,/hasDriveJoystick/);
 assert.match(html,/id="reverseBtn"/);
});
test('reverse selection stays latched while the player applies throttle and can return to forward',async()=>{
 const {composeGestureControls}=await import('../src/inputControls.js');
 const reverse=composeGestureControls({leftJoystick:{throttle:.8,brake:0,reverse:false,steer:0},manualGear:-1,autoSequential:false});
 assert.equal(reverse.reverse,true);assert.equal(reverse.throttle,.8);assert.equal(reverse.brake,0);
 const forward=composeGestureControls({leftJoystick:{throttle:.8,brake:0,reverse:false,steer:0},manualGear:1,autoSequential:false});
 assert.equal(forward.reverse,false);assert.equal(forward.throttle,.8);
 const e=new MacroDriftEngine();
 for(let i=0;i<180;i++)e.step(1/60,{throttle:.8,reverse:true});
 assert.ok(e.snapshot().speed>1,'reverse gear must propel the player backwards');
 assert.ok(e.snapshot().x>0,'reverse must move opposite the car forward heading');
});
test('camera directors receive signed live vehicle velocity and reset after recovery',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/Number\.isFinite\(latestSim\?\.vx\)\?latestSim\.vx/);
 assert.match(main,/Number\.isFinite\(latestSim\?\.vz\)\?latestSim\.vz/);
 assert.match(main,/chaseDirector\?\.reset\(\);cockpitDirector\?\.reset\(\);cinematicDirector\?\.reset\(\);actionDirector\?\.reset\(\)/);
});


test('non-critical radar and garage stat rendering is throttled without reducing simulation updates',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/trackMapRefresh\+=dt/);
 assert.match(main,/if\(trackMapRefresh>=\.1\)\{drawTrackMap\(\);drawRearMirror\(\);trackMapRefresh%=\.1;\}/);
 assert.match(main,/garageStatsRefresh\+=dt/);
 assert.match(main,/if\(garageStatsRefresh>=\.2\)\{syncGarageStats\(\);garageStatsRefresh%=\.2;\}/);
 const frame=main.slice(main.indexOf('function frame(){'),main.indexOf('async function init()',main.indexOf('function frame(){')));
 assert.match(frame,/engine\.step\(dt,/);
 assert.match(frame,/renderer\.render\(scene,camera\)/);
 assert.match(frame,/simBot\.beforeStep\(dt\)/);
});


test('uploaded driving stack is integrated for procedural engine, turbo, tyre screech and impact audio',async()=>{
 const [main,stack]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/macroDriftDrivingSystem.js',import.meta.url),'utf8')]);
 assert.match(main,/import \{ DrivingAudioEngine \} from '\.\/macroDriftDrivingSystem\.js/);
 assert.match(main,/const drivingAudio=new DrivingAudioEngine\(\)/);
 assert.match(main,/drivingAudio\.update\(engine\.snapshot\(\),state\.started\)/);
 assert.match(main,/drivingAudio\.playImpact\(intensity\)/);
 for(const feature of ['playTurboBlowOff','playShiftPop','screechFilter','playImpact','class DriftVFXSystem','class MacroDriftEngine','class DrivingInputManager'])assert.ok(stack.includes(feature),feature+' should be retained in the imported driving stack');
});


test('clutch kick can initiate a player-controlled drift without a handbrake hold',()=>{
 const e=new MacroDriftEngine();
 for(let i=0;i<150;i++)e.step(1/60,{throttle:1,steer:.7});
 let s=e.step(1/60,{throttle:1,steer:.7,clutchKick:true});
 for(let i=0;i<24;i++)s=e.step(1/60,{throttle:1,steer:.7,clutchKick:true});
 assert.ok(s.drifting,'clutch kick plus steering should initiate drift above the speed threshold');
 assert.ok(Math.abs(s.slipAngle)>.01,'the drift should produce measurable tyre slip');
 assert.ok(Number.isFinite(s.rpm)&&s.rpm<=e.config.redlineRpm);
});


test('drift sparks use a bounded single-draw instanced pool and emit only during hard player slides',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes("mesh.name='pooled-drift-wheel-sparks'"));
 assert.ok(main.includes('new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,sparkCapacity)'));
 assert.ok(main.includes('if(active&&speed>6&&slip>.3)'));
 assert.ok(main.includes('updateDriftSparks(dt,sim,active,slip,speed)'));
 assert.ok(main.includes('createDriftSmoke();createDriftSparks()'));
});


test('reference-world surfacing includes woven breakfast gingham and kraft cardboard materials',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes("paperKind=map.id==='breakfast'?'cloth':map.id==='attic'?'cardboard':'paper'"));
 assert.ok(main.includes("if(kind==='cloth')"));
 assert.ok(main.includes("if(kind==='cardboard')"));
 assert.ok(main.includes("kind==='cloth'||kind==='cardboard'?map:null"));
 assert.ok(main.includes("getSurfaceMaps().cloth.repeat.set(7,7)"));
 assert.ok(main.includes("getSurfaceMaps().cardboard.repeat.set(5,5)"));
});


test('reference wood surfaces use visible plank grain, growth rings and a colour texture map',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('Plank-aware oak grain'));
 assert.ok(main.includes('const plank=64'));
 assert.ok(main.includes('for(let ring=0;ring<3;ring++)'));
 assert.ok(main.includes('Staggered board-end joints'));
 assert.ok(main.includes('for(let row=0;row<4;row++)'));
 assert.ok(main.includes("kind==='wood'?map:(kind==='cloth'||kind==='cardboard'?map:null)"));
 assert.ok(main.includes("texturedMaterial(0xffffff,'wood',.76,0,{bumpScale:.038})"));
});


test('joystick downward travel supplies reverse throttle through the complete input-to-engine path',async()=>{
 const {joystickDriveInput,composeGestureControls}=await import('../src/inputControls.js');
 const input=joystickDriveInput(0,.82);assert.equal(input.reverse,true);assert.equal(input.brake,0);assert.ok(input.throttle>.8);
 const controls=composeGestureControls({leftJoystick:input});assert.equal(controls.reverse,true);assert.equal(controls.brake,0);assert.ok(controls.throttle>.8);
 const car=new MacroDriftEngine();let state;for(let i=0;i<180;i++)state=car.step(1/60,controls);
 assert.equal(state.reverse,true);assert.ok(state.speed>1);assert.ok(state.x>0,'reverse must move opposite the car forward heading');
 const revButton=composeGestureControls({leftJoystick:{throttle:.8,brake:0,reverse:false,steer:0},manualGear:-1,autoSequential:false});assert.equal(revButton.reverse,true);assert.equal(revButton.throttle,.8);
});

test('dual-thumb controls include simultaneous left-stick driving and steering',async()=>{
 const [main,html,bot]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../src/simBot.js',import.meta.url),'utf8')]);
 assert.match(html,/id="leftDriveStick"/);assert.match(html,/id="leftDriveKnob"/);assert.match(html,/right-drift-hint/);
 assert.match(main,/leftJoystick=\{throttle:input\.throttle,brake:input\.brake,reverse:input\.reverse,steer:input\.steer\}/);assert.match(main,/if\(typeof driveStickPointer==='number'&&e\.pointerId===driveStickPointer\)updateDriveStick\(e\.clientX,e\.clientY\)/);assert.match(main,/rightDriftGesture=\{active:drift>.12,drift\}/);
 assert.match(bot,/hasDriveJoystick/);
});

test('camera directors reduce unwanted movement, roll, shake and automatic cuts',async()=>{
 const [action,chase,cinema]=await Promise.all(['adaptiveActionCamera.js','dynamicChaseCamera.js','adaptiveCinematicCamera.js'].map(n=>readFile(new URL('../src/'+n,import.meta.url),'utf8')));
 assert.match(action,/this\.roll=0/);assert.doesNotMatch(action,/Math\.sin\(this\.time\*26\)/);assert.match(chase,/this\.pos\.copy\(this\.ideal\)/);assert.match(chase,/Math\.exp\(-16\*dt\)/);assert.match(action,/this\.camera\.position\.copy\(this\.desired\)/);assert.match(action,/Math\.exp\(-16\*dt\)/);assert.match(cinema,/cutInterval:18/);assert.match(cinema,/transitionRate:9/);assert.doesNotMatch(cinema,/Math\.sin\(this\.time\*28\)/);
});


test('route projection follows odometer arc continuity through crossings',async()=>{
 const source=await readFile(new URL('../src/worldDriveQa.js',import.meta.url),'utf8');
 assert.ok(source.includes('const projectedS=seg.start+seg.length*t'));
 assert.ok(source.includes('const predictedProgress=Math.min(totalLength,progress+odometerDelta)'));
 assert.ok(source.includes('let delta=projectedS-predictedProgress'));
 assert.ok(source.includes('const forwardWindow=Math.max(22,Math.min(70,seg.length*.12+18))'));
 assert.ok(source.includes('const score=distance+Math.abs(delta)*.035+headingError*.8'));
 assert.ok(source.includes('distanceToRoute(engine.x,engine.z,route)<map.laneWidth*.5'));
 assert.doesNotMatch(source,/const mid=seg\.start\+seg\.length\*\.5/);
 assert.ok(source.includes('const lookahead=clamp(6.5+Math.abs(engine.speed)*.32,6.5,12.5)'));
 assert.ok(source.includes('upcomingTurn*.55'));
 assert.ok(source.includes('targetHeadingError/engine.config.maxSteerAngle*1.15'));
});

test('collision camera preserves a stable arm and ignores impact velocity direction',async()=>{
 const [chase,cinema,action]=await Promise.all(['dynamicChaseCamera.js','adaptiveCinematicCamera.js','adaptiveActionCamera.js'].map(n=>readFile(new URL('../src/'+n,import.meta.url),'utf8')));
 assert.match(chase,/this\.c\.baseDistance\*\.82/);
 assert.match(chase,/THREE\.MathUtils\.damp\(this\.arm,wanted,18,dt\)/);
 assert.doesNotMatch(chase,/heading\.lerp\(this\.vel\.normalize\(\)/);
 assert.match(cinema,/transitionRate:9/);assert.match(cinema,/hit\.distance-\.48,6\.4,rayDistance/);
 assert.match(action,/this\.c\.cruiseDistance\*\.82/);
 assert.match(chase,/Math\.exp\(-16\*dt\)/);
});


test('map props no longer create hidden collision obstacles and domino chain stays off the racing line',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/function obstacleCirclesForMap\(\)\s*\{[\s\S]*?return \[\];/);
 assert.match(source,/x:-59,z:-5\.8/);
 assert.match(source,/TRACK_COLLIDERS=openWorldLayout\?\{segments:\[\],circles:\[\]\}:\{\.\.\.trackData\.colliders,circles:/);
});

test('stunt ramps launch a short visual jump without changing the engine control path',async()=>{
 const [source,stunt]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../src/stuntSystem.js',import.meta.url),'utf8')]);
 assert.match(source,/new StuntJumpController\(\)/);assert.match(source,/stuntJumpController\.step\(dt/);
 assert.match(source,/throttle:state\.brake\?0:state\.throttle/);
 assert.match(stunt,/Math\.abs\(speed\)>=this\.minSpeed/);assert.match(stunt,/this\.clearance\*4\*t\*\(1-t\)/);
 assert.match(stunt,/this\.cooldownDuration/);
});


test('stunt jump triggers only at speed, follows a smooth arc and respects cooldown',()=>{
 const jump=new StuntJumpController({minSpeed:4,duration:1,clearance:1.5,cooldown:3});
 const ramp={x:0,z:0,yaw:0,radius:2.5};
 let state=jump.step(1/60,{x:0,z:0,speed:2,yaw:0,ramp});assert.equal(state.airborne,false);
 state=jump.step(1/60,{x:0,z:0,speed:8,yaw:0,ramp});assert.equal(state.airborne,true);assert.equal(state.launches,1);
 let maxHeight=state.height;for(let i=0;i<30;i++){state=jump.step(1/60,{x:0,z:0,speed:8,yaw:0,ramp});maxHeight=Math.max(maxHeight,state.height);}
 assert.ok(maxHeight>1.4&&maxHeight<=1.51);for(let i=0;i<40;i++)state=jump.step(1/60,{x:0,z:0,speed:8,yaw:0,ramp});assert.equal(state.airborne,false);
 state=jump.step(1/60,{x:0,z:0,speed:8,yaw:0,ramp});assert.equal(state.launches,1,'cooldown prevents immediate relaunch');
});

test('track surface wear is deterministic, stays on the road and remains visual-only',async()=>{
 const [{MAPS},{createTrackSurfaceDetails,validateTrackSurfaceDetails}]=await Promise.all([import('../src/maps.js'),import('../src/trackSurfaceSystem.js')]);
 for(const map of Object.values(MAPS)){
  const first=createTrackSurfaceDetails(map),second=createTrackSurfaceDetails(map);
  assert.deepEqual(first,second,map.id+' wear layout must be deterministic');
  assert.ok(first.scuffs.length>=8,map.id+' should receive tyre-wear marks');
  assert.ok(first.edgeChips.length>0,map.id+' should receive edge wear');
  assert.ok(validateTrackSurfaceDetails(map,first),map.id+' surface detail must remain within road bounds');
 }
 const source=await readFile(new URL('../src/trackSurfaceSystem.js',import.meta.url),'utf8');
 assert.ok(source.includes('return {scuffs,edgeChips};'));
});


test('map landmark boxes are filtered out of the driving corridor and track reflectors are instanced',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('function sceneryOverlapsDriveLine(x,z,w,d)'));
 assert.ok(main.includes('if(sceneryPlacement&&parent===scene&&sceneryOverlapsDriveLine(x,z,w,d))return;'));
 assert.ok(main.includes("mesh.name='track-edge-reflectors'"));
 assert.ok(!main.includes('new THREE.Mesh(new THREE.BoxGeometry(.16,.035,.22),reflectorMat)'));
 assert.ok(main.includes('sceneryPlacement=false'));
});

test('driving HUD hides nonessential telemetry while preserving core player controls',async()=>{
 const [html,css,bot]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8'),
  readFile(new URL('../src/simBot.js',import.meta.url),'utf8')
 ]);
 for(const id of ['leftDriveStick','leftDriveKnob','steeringWheel','handbrakeBtn','boostBtn','recoverBtn','pauseBtn','speed'])assert.match(html,new RegExp('id="'+id+'"'));
 assert.match(css,/#hud:not\(\.hud-show-carSwitcher\) \.live-car-switcher/);
 assert.match(css,/#hud:not\(\.hud-show-raceHeader\) \.race-header/);
 assert.match(css,/#hud:not\(\.hud-show-trackMap\) \.track-map/);
 assert.match(css,/#hud:not\(\.hud-show-rearMirror\) \.rear-mirror/);
 assert.match(css,/#hud:not\(\.hud-show-telemetry\) #macroTelemetry/);
 assert.match(css,/#hud:not\(\.hud-show-instructions\) \.motion-instructions/);
 assert.doesNotMatch(bot,/w\.append\(button\('AUTO QA'/);
});


test('every removed cockpit panel is available as a persistent menu option',async()=>{
 const [html,css,main]=await Promise.all([
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8'),
  readFile(new URL('../src/main.js',import.meta.url),'utf8')
 ]);
 const keys=['raceHeader','trackMap','rearMirror','telemetry','driftCallout','carSwitcher','instructions','speedMeta','gearMode','reverse'];
 for(const key of keys){assert.ok(html.includes('data-hud-option="'+key+'"'),'missing menu option '+key);assert.ok(main.includes("'hud-show-'+key")||main.includes('data-hud-option'),'missing option handler '+key);}
 assert.match(main,/macro-drift\.hud-options\.v1/);
 assert.match(main,/hudResetBtn/);
 assert.match(css,/#menu \.menu-workspace\{max-height:100%;height:100%;overflow:hidden\}/);
 assert.match(css,/\.menu-view\{[^}]*overflow-y:auto/);
 assert.match(css,/\.cockpit-options-grid\{display:grid/);
 for(const id of ['leftDriveStick','steeringWheel','handbrakeBtn','boostBtn','recoverBtn','pauseBtn'])assert.ok(html.includes('id="'+id+'"'));
});

test('clean cockpit defaults hide optional panels without hiding core driving controls',async()=>{
 const css=await readFile(new URL('../style.css',import.meta.url),'utf8');
 for(const selector of ['.race-header','.track-map','.rear-mirror','#macroTelemetry','#macroDriftCallout','.live-car-switcher','.motion-instructions','.gear-mode-btn','.reverse-control','.speed-meta'])assert.ok(css.includes('hud-show-'),'missing configurable HUD rule for '+selector);
 assert.match(css,/#hud:not\(\.hud-show-trackMap\) \.track-map/);
 assert.match(css,/#hud:not\(\.hud-show-rearMirror\) \.rear-mirror/);
});


test('open world and racing are separate selectable persisted game modes',async()=>{
 const [prefs,main,html,css]=await Promise.all([
  readFile(new URL('../src/playerPreferences.js',import.meta.url),'utf8'),
  readFile(new URL('../src/main.js',import.meta.url),'utf8'),
  readFile(new URL('../index.html',import.meta.url),'utf8'),
  readFile(new URL('../style.css',import.meta.url),'utf8')
 ]);
 assert.match(prefs,/gameMode:value\.gameMode==='race'\?'race':'openWorld'/);
 assert.match(main,/if\(activeGameMode!=='race'\|\|state\.finished\)return/);
 assert.match(main,/raceCountdown=activeGameMode==='race'\?3:0/);
 assert.match(main,/setGameMode\(activeGameMode\)/);
 assert.match(main,/data-game-mode/);
 assert.match(html,/data-game-mode="openWorld"/);
 assert.match(html,/data-game-mode="race"/);
 assert.match(html,/id="raceLapLabel"/);
 assert.match(html,/id="raceCheckpointLabel"/);
 assert.match(css,/\.mode-picker\{display:grid/);
});

test('free-drive HUD does not show lap or checkpoint progress',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/if\(lap\)lap\.textContent=activeGameMode==='openWorld'\?'FREE DRIVE'/);
 assert.match(main,/checkpoint\)checkpoint\.textContent=activeGameMode==='openWorld'\?'—'/);
 assert.match(main,/activeGameMode==='openWorld'\?MAPS\[activeMapId\]\.name\.toUpperCase\(\)\+'  ·  OPEN WORLD/);
});

test('each open world has its own connected road topology, clear spawn and unrestricted free drive',async()=>{
 const {MAPS,buildOpenWorldGeometry}=await import('../src/maps.js');
 const signatures=new Set();
 const distanceToRoad=(x,z,road)=>{const dx=Math.sin(road.yaw)*road.length/2,dz=Math.cos(road.yaw)*road.length/2;const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,px=bx-ax,pz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*px+(z-az)*pz)/(px*px+pz*pz)));return Math.hypot(x-ax-px*t,z-az-pz*t);};
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  assert.ok(world.roads.length>=12,map.name+' needs a richer street network');
  assert.equal(world.rails.length,0);assert.deepEqual(world.colliders,{segments:[],circles:[]});
  assert.ok(world.roads.every(road=>road.length>8&&road.width>=7));
  assert.ok(Math.min(...world.roads.map(road=>distanceToRoad(world.start.x,world.start.z,road)))<.1,map.name+' spawn must be on a road');
  assert.ok(Math.min(...world.roads.map(road=>distanceToRoad(world.stunt.x,world.stunt.z,road)))<.1,map.name+' stunt pad must meet a road');
  const signature=world.roads.map(r=>[r.x,r.z,r.length,r.yaw].map(v=>v.toFixed(2)).join(',')).sort().join('|');
  signatures.add(signature);
 }
 assert.equal(signatures.size,Object.keys(MAPS).length,'all destinations must have distinct road topology');
});

test('every open world keeps four separated destination POIs outside the drive corridors',async()=>{
 const {MAPS,buildOpenWorldGeometry}=await import('../src/maps.js');
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  assert.deepEqual(world.districts.map(d=>d.id),['service-depot','clocktower-plaza','garden-pocket','stunt-yard']);
  assert.equal(new Set(world.districts.map(d=>d.name)).size,4);
  assert.equal(new Set(world.districts.map(d=>d.x+','+d.z)).size,4);
  for(const district of world.districts){
   assert.ok(['garage','tower','garden','stunt'].includes(district.kind));
   const clearance=Math.min(...world.roads.map(road=>{const dx=Math.sin(road.yaw)*road.length/2,dz=Math.cos(road.yaw)*road.length/2,ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,px=bx-ax,pz=bz-az,t=Math.max(0,Math.min(1,((district.x-ax)*px+(district.z-az)*pz)/(px*px+pz*pz)));return Math.hypot(district.x-ax-px*t,district.z-az-pz*t);}));
   assert.ok(clearance>8,map.name+' POI should sit away from its roads');
  }
 }
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/if\(openWorldLayout\)\{\s*const districtBase/);
 assert.match(source,/sceneryRoute=openWorldLayout\?\[\]:map\.route/);
});

test('all eleven race destinations are kilometre-class and preserve car-scale road widths',async()=>{
 const {MAPS,MAP_WORLD_SCALE,buildTrackGeometry,buildOpenWorldGeometry}=await import('../src/maps.js');
 assert.equal(MAP_WORLD_SCALE,8);
 for(const map of Object.values(MAPS)){
  const length=map.route.reduce((total,p,i)=>{const q=map.route[(i+1)%map.route.length];return total+Math.hypot(q[0]-p[0],q[1]-p[1]);},0);
  assert.ok(length>=1000,map.name+' race lap should exceed one kilometre');
  const track=buildTrackGeometry(map);
  assert.ok(track.roads.every(road=>road.width===map.laneWidth&&road.width>=6.8),map.name+' road width must remain car-scale');
  const world=buildOpenWorldGeometry(map);
  assert.ok(world.roads.reduce((sum,road)=>sum+road.length,0)>=1000,map.name+' open-world street network should exceed one kilometre');
 }
});


test('map scenery is positioned in kilometre-scale world metres while props retain car-relative dimensions',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/const addSceneryBox=\(parent,w,h,d,material,x,y,z/);
 assert.match(main,/x\*MAP_WORLD_SCALE/);assert.match(main,/z\*MAP_WORLD_SCALE/);
 assert.match(main,/buildDestinationLandmarks\(\{id:activeMapId,scene,addBox:addSceneryBox,mat\}\)/);
});

test('scenery positions are scaled exactly once before road-clearance filtering',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/const addSceneryBox=\(parent,w,h,d,material,x,y,z,...rotation\)=>addBox\(parent,w,h,d,material,Number\.isFinite\(x\)\?x\*MAP_WORLD_SCALE:x,y,Number\.isFinite\(z\)\?z\*MAP_WORLD_SCALE:z/);
 const addBox=main.slice(main.indexOf('function addBox('),main.indexOf('function flushBoxBatches'));
 assert.doesNotMatch(addBox,/x\*=MAP_WORLD_SCALE|z\*=MAP_WORLD_SCALE/);
 assert.match(addBox,/sceneryOverlapsDriveLine\(x,z,w,d\)/);
});

test('isolated map QA controller never applies throttle and service brake together',async()=>{
 const qa=await readFile(new URL('../src/worldDriveQa.js',import.meta.url),'utf8');
 assert.match(qa,/const throttle=speedError>0\?clamp\(speedError\*\.58,\.28,1\):0/);
 assert.match(qa,/const brake=speedError<-.35\?clamp\(\(-speedError-\.35\)\*\.34,0,\.82\):0/);
 assert.match(qa,/const lookahead=clamp\(6\.5\+Math\.abs\(engine\.speed\)\*\.32,6\.5,12\.5\)/);
});


test('destination landmark kits include a second fine-detail construction pass for all eleven themes',async()=>{
 const source=await readFile(new URL('../src/mapLandmarkSystem.js',import.meta.url),'utf8');
 for(const id of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'])assert.match(source,new RegExp("id==='"+id+"'"));
 assert.match(source,/Fine-scale construction pass/);
 assert.match(source,/addFastenerRow/);assert.match(source,/edgeBand/);
 assert.match(source,/addDetail\(/);
});


test('all eleven destinations receive assembled, theme-specific roadside architecture',async()=>{
 const source=await readFile(new URL('../src/mapLandmarkSystem.js',import.meta.url),'utf8');
 for(const id of ['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic']){
  assert.match(source,new RegExp(id+":\\{frame:"));
 }
 assert.match(source,/Architectural assembly pass/);
 assert.match(source,/buildPavilion\(-46,-40,0\)/);
 assert.match(source,/buildPavilion\(46,40,1\)/);
 assert.match(source,/architecture\.form==='gable'/);
 assert.match(source,/architecture\.form==='shed'/);
 assert.match(source,/architecture\.form==='flat'/);
 assert.match(source,/scenery only/);
});


test('grand map expansion doubles destination scale and widens all race and free-drive roads',async()=>{
 const {MAPS,MAP_WORLD_SCALE,buildTrackGeometry,buildOpenWorldGeometry}=await import('../src/maps.js');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.equal(MAP_WORLD_SCALE,8);
 assert.match(main,/addBox\(scene,1120,\.9,1120,wood/);
 assert.match(main,/openWorldLayout\.ribbons\.map\(points=>\(\{points,width:9\.2,closed:false\}\)\)/);
 for(const map of Object.values(MAPS)){
  assert.ok(map.laneWidth>=6.8,map.name+' racing lane must be widened for high-speed driving');
  const race=buildTrackGeometry(map);
  assert.ok(race.roads.every(road=>road.width===map.laneWidth));
  const world=buildOpenWorldGeometry(map);
  assert.ok(world.roads.every(road=>road.width===9.2));
  const lap=map.route.reduce((sum,p,i)=>{const q=map.route[(i+1)%map.route.length];return sum+Math.hypot(q[0]-p[0],q[1]-p[1]);},0);
  assert.ok(lap>2000,map.name+' race lap must expand to over two kilometres');
  assert.ok(world.roads.reduce((sum,r)=>sum+r.length,0)>2000,map.name+' free-drive roads must expand beyond two kilometres');
 }
});

test('joystick receives iOS touch on its own hit surface and streams that same finger into live controls',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const block=main.slice(main.indexOf("const driveStick=$('leftDriveStick')"),main.indexOf("const hold=(id,key,onVal,offVal)=>"));
 assert.ok(block.includes("addEventListener('touchstart',e=>"));
 assert.ok(block.includes("addEventListener('touchmove',e=>"));
 assert.ok(block.includes("addEventListener('touchend',releaseDriveTouch"));
 assert.ok(block.includes("driveStick.addEventListener('pointerdown',e=>"));
 assert.ok(block.includes("e.pointerType==='touch'"));
 assert.ok(block.includes('driveTouchId=touch.identifier'));
 assert.ok(block.includes('updateDriveStick(touch.clientX,touch.clientY)'));
 assert.ok(block.includes('state.driveStickInput={active:true'));
 assert.ok(block.includes('resetDriveStick();'));
 assert.ok(!block.includes('pointInsideDriveStick'));
 assert.ok(!block.includes("\n    addEventListener('pointerdown',e=>"));
 assert.ok(main.includes("STICK '+stick.source"));
});
test('2D drive stick maps all four directions, clamps travel and returns to neutral',()=>{
 const up=readDriveStick(0,-42),down=readDriveStick(0,42),left=readDriveStick(-42,0),right=readDriveStick(42,0),diag=readDriveStick(42,-42),center=readDriveStick(0,0);
 assert.ok(up.throttle>.9&&!up.reverse);assert.ok(down.reverse&&down.throttle>.9);
 assert.ok(left.steer<-.9&&right.steer>.9);assert.ok(diag.throttle>.5&&diag.steer>.5);
 assert.ok(Math.hypot(diag.x,diag.y)<=42.001);assert.deepEqual(center,{x:0,y:0,throttle:0,brake:0,reverse:false,steer:0});
});
test('all eleven racing routes receive continuous miter-joined road ribbons without changing driving geometry',async()=>{
 const {MAPS}=await import('../src/maps.js');
 const {buildTrackRibbon}=await import('../src/trackRibbon.js');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/buildTrackRibbon\(path\.points,path\.width,path\.closed\)/);
 assert.match(main,/continuous-racing-road-ribbon/);
 assert.match(main,/if\(!openWorldLayout\)/);
 for(const map of Object.values(MAPS)){
  const ribbon=buildTrackRibbon(map.route,map.laneWidth),count=map.route.length;
  assert.equal(ribbon.positions.length,count*6,map.name+' ribbon must have two vertices per route point');
  assert.equal(ribbon.uvs.length,count*4);
  assert.equal(ribbon.indices.length,count*6);
  assert.ok(ribbon.indices.every(index=>Number.isInteger(index)&&index>=0&&index<count*2));
  assert.ok([...ribbon.positions,...ribbon.uvs].every(Number.isFinite),map.name+' ribbon coordinates must remain finite');
  assert.ok(ribbon.totalLength>1000,map.name+' ribbon must cover the full kilometre-class lap');
  assert.ok(ribbon.maxMiterOffset<=map.laneWidth*1.1+1e-8,map.name+' corner joins must have bounded miters');
  assert.ok(ribbon.maxMiterOffset>=map.laneWidth*.5);
 }
});

test('all eleven open worlds render continuous street surfaces through every connected road path',async()=>{
 const {MAPS,buildOpenWorldGeometry}=await import('../src/maps.js');
 const {buildTrackRibbon}=await import('../src/trackRibbon.js');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/continuous-open-world-street-ribbon-/);
 assert.match(main,/openWorldLayout\.ribbons\.map\(points=>\(\{points,width:9\.2,closed:false\}\)\)/);
 assert.match(main,/buildTrackRibbon\(path\.points,path\.width,path\.closed\)/);
 for(const map of Object.values(MAPS)){
  const world=buildOpenWorldGeometry(map);
  assert.equal(world.roads.length,world.ribbons.reduce((sum,path)=>sum+path.length-1,0),map.name+' road segments must match continuous street paths');
  assert.ok(world.ribbons.length>=4,map.name+' must expose its connected free-drive streets');
  for(const path of world.ribbons){
   const ribbon=buildTrackRibbon(path,9.2,false);
   assert.equal(ribbon.indices.length,(path.length-1)*6);
   assert.equal(ribbon.positions.length,path.length*6);
   assert.ok([...ribbon.positions,...ribbon.uvs].every(Number.isFinite),map.name+' street surface must remain finite');
   assert.ok(ribbon.totalLength>0);
   assert.ok(ribbon.maxMiterOffset<=9.2*1.1);
  }
 }
});

test('2D left stick drives and steers together while right-side downward pulls only drift',async()=>{
 const {composeGestureControls}=await import('../src/inputControls.js');
 const stick=composeGestureControls({leftJoystick:{throttle:.82,brake:0,reverse:false,steer:-.76}});
 assert.equal(stick.throttle,.82);assert.equal(stick.steer,-.76);assert.equal(stick.handbrake,false);
 const gesture=composeGestureControls({rightDriftGesture:{active:true,drift:1}});
 assert.equal(gesture.throttle,0);assert.equal(gesture.steer,0);assert.equal(gesture.handbrake,true);assert.equal(gesture.driftRatio,1);
 const [main,index,classic]=await Promise.all([readFile(new URL('../src/main.js',import.meta.url),'utf8'),readFile(new URL('../index.html',import.meta.url),'utf8'),readFile(new URL('../classic-race.html',import.meta.url),'utf8')]);
 assert.match(main,/e\.preventDefault\(\)/);assert.match(main,/rightDriftGesture=\{active:drift>.12,drift\}/);
 for(const page of [index,classic]){assert.match(page,/id="leftDriveStick"/);assert.match(page,/id="leftDriveKnob"/);}
});

test('all destinations receive safe roadside bridge portals and layered terrain transitions',async()=>{
 const {MAPS,buildTrackGeometry,buildOpenWorldGeometry}=await import('../src/maps.js');
 const {buildBridgePlan}=await import('../src/roadsideInfrastructure.js');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/continuous-road-shoulder-/);
 assert.match(main,/Layered miniature terrain plinth/);
 assert.match(main,/5\.2 m opening clears every car/);
 for(const map of Object.values(MAPS)){
  for(const track of [buildTrackGeometry(map),buildOpenWorldGeometry(map)]){
   const bridges=buildBridgePlan(track.roads,{maxStructures:2,minLength:24,minSpacing:34,shoulder:1.35,clearance:5.2});
   assert.ok(bridges.length>=1,map.name+' should have a bridge portal');
   for(const bridge of bridges){
    assert.ok([bridge.x,bridge.z,bridge.yaw,bridge.span,bridge.supportOffset,bridge.clearance].every(Number.isFinite));
    assert.ok(bridge.supportOffset>bridge.width*.5,'bridge piers must stay outside the road edge');
    assert.ok(bridge.clearance>=5.2,'bridge opening must clear the car');
    assert.ok(bridge.span>bridge.width);
   }
  }
 }
});


test('full-map QA is never run automatically during normal game startup',async()=>{
 const bot=await readFile(new URL('../src/simBot.js',import.meta.url),'utf8');
 const mount=bot.slice(bot.indexOf('mountUi(){'),bot.indexOf('headless(){'));
 assert.match(mount,/if\(q==='1'\|\|q==='loop'\)/);
 assert.match(mount,/if\(q==='1'\|\|q==='loop'\)\{requestAnimationFrame\(\(\)=>requestAnimationFrame\(\(\)=>this\.start\(q==='loop'\)\)\);\}/);
});

test('race countdown never gates live player physics or joystick sampling',async()=>{
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const frame=main.slice(main.indexOf('function frame(){'),main.indexOf('async function init(){'));
 const countdownEnd=frame.indexOf("if(raceGoTimer>0)");
 const physics=frame.indexOf('const sim=engine.step(dt,');
 assert.ok(countdownEnd>0&&physics>countdownEnd,'player engine step must run independently of countdown display');
 assert.match(frame,/if\(raceCountdown>0\)\{[\s\S]*?\}\s*if\(raceGoTimer>0\)/);
 assert.match(frame,/(?:frameSyncInputs|syncInputs)\(\);[\s\S]*?const liveStick=state\.driveStickInput/);
 assert.match(frame,/car\.position\.set\(sim\.x,\.08\+stunt\.height,sim\.z\)/);
});
