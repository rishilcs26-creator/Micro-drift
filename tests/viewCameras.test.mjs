import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CockpitPOVCamera,DynamicChaseCamera,AdaptiveCinematicDirector,AdaptiveActionDirector,CAMERA_IDS,CAMERA_LABELS,blendCameraPoses,anchorThirdPersonCameraPose} from '../src/viewCameras.js';
import {MacroDriftEngine} from '../src/engine.js';
const makeCar=(x=0,z=0,yaw=0,speed=0)=>({x,y:.08,z,yaw,speed,vx:0,vz:speed,boost:false,airborne:false,slipAngle:0,steer:0,throttle:0,brake:0});
const cameras=()=>[new DynamicChaseCamera(),new CockpitPOVCamera(),new AdaptiveCinematicDirector(),new AdaptiveActionDirector()];
const values=p=>[p.position.x,p.position.y,p.position.z,p.target.x,p.target.y,p.target.z,p.up.x,p.up.y,p.up.z,p.fov];
test('the four approved camera identities are exposed in the intended order',()=>{
 assert.deepEqual(CAMERA_IDS,['chase','cockpit','cinematic','action']);
 assert.equal(CAMERA_LABELS.chase,'DYNAMIC CHASE');assert.equal(CAMERA_LABELS.cockpit,'COCKPIT POV');
 assert.match(CAMERA_LABELS.cinematic,/CINEMATIC DIRECTOR/);assert.match(CAMERA_LABELS.action,/ACTION DIRECTOR/);
 const cams=cameras();assert.equal(new Set(cams.map(c=>c.constructor)).size,4);
 for(const c of cams)for(const v of values(c.update(1/60,makeCar())))assert.ok(Number.isFinite(v));
});
test('cockpit camera sits at driver-seat height ahead of vehicle origin with a near-level horizon',()=>{
 const p=new CockpitPOVCamera().update(1/60,makeCar());
 assert.ok(p.position.y>.65&&p.position.y<1.25);assert.ok(p.position.z>0);
 assert.ok(Math.abs(p.roll)<.07);
});
test('dynamic chase stays low and behind the car while aiming at its centre',()=>{
 const p=new DynamicChaseCamera().update(1/60,makeCar());
 assert.ok(p.position.y<2);assert.ok(p.position.z<0);assert.ok(Math.abs(p.target.z)<.01);
});
test('dynamic chase keeps a close road-level composition around the vehicle',()=>{
 const p=new DynamicChaseCamera().update(1/60,makeCar());
 assert.ok(Math.abs(p.position.z+4.7)<.1,'default chase distance should be about 4.7 metres');
 assert.ok(p.position.y<1.4,'camera should stay low behind the car');
 assert.ok(Math.abs(p.target.x)<.01&&Math.abs(p.target.z)<.01,'look target should remain on the vehicle centre');
});
test('dynamic chase velocity blend has a reverse guard',()=>{
 const camera=new DynamicChaseCamera();camera.update(1/60,{...makeCar(0,0,0,12),vx:0,vz:-12,reverse:true});
 let p;for(let i=0;i<120;i++)p=camera.update(1/60,{...makeCar(0,0,0,12),vx:0,vz:-12,reverse:true});
 assert.ok(p.position.z<0);
});
test('chase camera counter-swings gently to retain the car and drift exit line',()=>{
 const neutral=new DynamicChaseCamera(),drifting=new DynamicChaseCamera();
 const a=neutral.update(1/60,makeCar());drifting.update(1/60,{...makeCar(),slipAngle:.65,steer:-.7,handbrake:true});
 let moved;for(let i=0;i<90;i++)moved=drifting.update(1/60,{...makeCar(),slipAngle:.65,steer:-.7,handbrake:true});
 assert.ok(Math.abs(moved.position.x-a.position.x)>.15);
});
test('cinematic director uses restrained ground-level shots and eases between them',()=>{
 const camera=new AdaptiveCinematicDirector();let p=camera.update(1/60,makeCar());
 for(let i=0;i<90;i++)p=camera.update(1/60,{...makeCar(0,0,0,15),slipAngle:.6});
 assert.ok(p.position.y<2.6);
 let previous=p;for(let i=0;i<30;i++){p=camera.update(1/60,{...makeCar(0,0,0,15),slipAngle:0});assert.ok(Math.hypot(p.position.x-previous.position.x,p.position.y-previous.position.y,p.position.z-previous.position.z)<.5);previous=p;}
});
test('adaptive action director increases action framing without excessive roll or height',()=>{
 const camera=new AdaptiveActionDirector(),calm=camera.update(1/60,makeCar());let action;
 for(let i=0;i<90;i++)action=camera.update(1/60,{...makeCar(0,0,0,24),slipAngle:.72,boost:true,airborne:true,verticalVelocity:4});
 assert.ok(action.position.y-calm.position.y<.8);assert.ok(Math.abs(action.roll)<=.075);assert.ok(action.fov>=calm.fov);
});
test('camera switching and simulation never mutate player vehicle state or controls',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});engine.step(1/60,{throttle:1,steer:.3});
 const before=engine.snapshot();for(const c of cameras())c.update(1/60,{...before,y:before.height});
 const after=engine.snapshot();assert.equal(after.x,before.x);assert.equal(after.z,before.z);assert.equal(after.yaw,before.yaw);assert.equal(after.vx,before.vx);assert.equal(after.vz,before.vz);
});
test('all four cameras remain finite through 40 seconds of throttle, braking, reverse, drift, boost and jumps',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});const cams=cameras();let sim;
 for(let i=0;i<2400;i++){
  const phase=i%600,input=phase<120?{throttle:1}:phase<220?{throttle:1,steer:.85,handbrake:true}:phase<300?{brake:1,steer:-.3}:phase<420?{reverse:true,throttle:.8,steer:-.5}:{throttle:1,steer:-.7,boost:true};
  sim=engine.step(1/60,input);
  const car={...sim,y:sim.height+.08,speed:sim.speed,boost:sim.boostActive,throttle:input.throttle||0,brake:input.brake||0,reverse:!!input.reverse,steer:input.steer||0,handbrake:!!input.handbrake};
  for(const c of cams){const p=c.update(1/60,car);for(const v of values(p))assert.ok(Number.isFinite(v));assert.ok(p.fov>=50&&p.fov<=85);assert.ok(p.position.y>=car.y+.45);}
 }
 assert.ok(Math.abs(sim.distance)>0);
});
test('impact shake is isolated to the selected camera and decays smoothly',()=>{
 const a=new AdaptiveActionDirector(),b=new AdaptiveActionDirector();a.triggerImpact(.8);
 const car=makeCar(),p0=a.update(1/60,car),q0=b.update(1/60,car);assert.notDeepEqual(p0.position,q0.position);
 let p=p0,q=q0;for(let i=0;i<240;i++){p=a.update(1/60,car);q=b.update(1/60,car)}
 assert.ok(Math.abs(p.position.x-q.position.x)<.02);assert.ok(Math.abs(p.position.y-q.position.y)<.02);
});
test('camera pose blending clamps alpha and preserves exact endpoints',()=>{
 const a=new DynamicChaseCamera().update(1/60,makeCar()),b=new CockpitPOVCamera().update(1/60,makeCar(2,0,Math.PI/2));
 assert.deepEqual(blendCameraPoses(a,b,0),a);assert.deepEqual(blendCameraPoses(a,b,1),b);
 const middle=blendCameraPoses(a,b,.5);assert.ok(middle.fov>Math.min(a.fov,b.fov)&&middle.fov<Math.max(a.fov,b.fov));
 assert.deepEqual(blendCameraPoses(a,b,NaN),a);
});
test('settings and runtime expose the four approved modes and F3-only letterbox',async()=>{
 const {readFileSync}=await import('node:fs');const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8'),html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../style.css',import.meta.url),'utf8'),prefs=readFileSync(new URL('../src/playerPreferences.js',import.meta.url),'utf8');
 for(const id of CAMERA_IDS){assert.match(main,new RegExp(id+':new .*'));assert.ok(html.includes('data-race-camera="'+id+'"'));}
 assert.match(main,/cameraControllers\[raceCameraMode\]\.update/);assert.match(main,/CAMERA_IDS\[Number\(k\)-1\]/);
 assert.match(main,/cinematic-camera-active/);assert.match(css,/cinematic-camera-active/);assert.match(main,/const changed=mode!==raceCameraMode/);assert.match(main,/raceCameraPill.*addEventListener/);assert.match(html,/id="raceCameraPill"/);assert.match(main,/raceCameraPill.*addEventListener/);assert.match(prefs,/camera:'chase'/);assert.ok(html.includes('style.css?v=camera-perspectives-3&speed-blur-1')&&html.includes('garage-tire-service-1&v8-engine-audio-1\"'));assert.ok(html.includes('src="./src/main.js?v=adaptive-suspension-damping-1&progressive-brake-pressure-1&day-night-cycle-1&moonlit-night-sky-1&destination-window-glow-1&ambient-open-world-traffic-2&player-aware-traffic-1&adaptive-traffic-corner-speed-1&weather-responsive-traffic-headlights-1&ambient-traffic-signals-1&traffic-vehicle-detail-1&weather-responsive-road-markings-1&surface-aware-drift-effects-1&adaptive-suspension-damping-1&adaptive-wheel-torque-1&adaptive-abs-1&adaptive-brake-cooling-1&adaptive-engine-thermal-1&adaptive-transmission-thermal-1&transmission-overheat-protection-1&thermal-adaptive-shift-1&progressive-shift-torque-1&clutch-thermal-wear-1&rear-axle-torque-vectoring-1&power-close-camera-1&performance-gearing-1&launch-control-rpm-1&quiet-open-world-discoveries-1&open-world-discovery-journal-1&physical-discovery-landmarks-1&discovery-landscape-transitions-1&destination-discovery-ecology-1&scenic-discovery-wildlife-1&dynamic-wind-gusts-1&low-lying-mist-1&wet-road-reflections-1&weather-driven-tire-spray-1&tire-water-displacement-1&adaptive-tire-contact-patch-1&soft-ground-tire-ruts-1&visible-soft-ground-tire-tracks-1&adaptive-offroad-tread-1&garage-tread-setups-1&live-tire-diagnostics-1&garage-tire-service-1&per-wheel-alignment-1&adaptive-suspension-geometry-1&highway-speed-mobile-performance-1&v8-powertrain-wheel-torque-1&v8-engine-audio-1&mobile-adaptive-shadow-quality-1&surface-aware-tyre-audio-2&adaptive-contextual-audio-1"'));
 assert.doesNotMatch(main,/FixedCameraController|CloseCameraController|SteadyCameraController/);
});

test('third-person chase camera keeps the vehicle centre on the camera optical axis',()=>{
 const camera=new DynamicChaseCamera();let pose;
 for(let i=0;i<180;i++){
  const x=18*Math.sin(i/37),z=i*.22,yaw=.35*Math.sin(i/29);
  pose=camera.update(1/60,makeCar(x,z,yaw,28));
 }
 assert.ok(Math.abs(pose.target.x-18*Math.sin(179/37))<.015);
 assert.ok(Math.abs(pose.target.z-179*.22)<.015);
 assert.ok(Math.abs(pose.target.y-.70)<.02);
});

test('cinematic and action third-person modes keep their target on the car through drift and jumps',()=>{
 for(const Camera of [AdaptiveCinematicDirector,AdaptiveActionDirector]){
  const camera=new Camera();let pose;
  for(let i=0;i<150;i++){
   const car={...makeCar(i*.12,-i*.08,.4,32),y:.35,slipAngle:.72,airborne:i>90,boost:i%3===0};
   pose=camera.update(1/60,car);
  }
  assert.ok(Math.abs(pose.target.x-17.88)<.02);
  assert.ok(Math.abs(pose.target.z+11.92)<.02);
  assert.ok(Math.abs(pose.target.y-.97)<.02);
 }
});


test('third-person camera transitions re-anchor the blended target to the live vehicle centre',()=>{
 const stale={position:{x:0,y:4,z:-5},target:{x:-8,y:1,z:14},up:{x:0,y:1,z:0},roll:0,fov:66};
 const vehicle={x:23.5,y:.42,z:-17.25};
 for(const mode of ['chase','cinematic','action']){
  const anchored=anchorThirdPersonCameraPose(stale,vehicle,mode);
  assert.deepEqual(anchored.target,{x:23.5,y:1.04,z:-17.25});
  assert.notEqual(anchored,stale);
 }
 assert.equal(anchorThirdPersonCameraPose(stale,vehicle,'cockpit'),stale);
});


test('third-person camera position follows the vehicle in world space without positional lag',()=>{
 for(const Camera of [DynamicChaseCamera,AdaptiveCinematicDirector,AdaptiveActionDirector]){
  const camera=new Camera();
  const first=camera.update(1/60,{...makeCar(0,0,0,18),y:.4});
  const second=camera.update(1/60,{...makeCar(100,0,0,18),y:.4});
  assert.ok(Math.abs((second.position.x-first.position.x)-100)<.02,Camera.name+' camera position must translate with vehicle');
  assert.ok(Math.abs(second.target.x-100)<.02,Camera.name+' target must remain on vehicle');
  assert.ok(Math.abs(second.target.z)<.02);
 }
});
