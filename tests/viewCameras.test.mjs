import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ActionCameraController,CloseCameraController,SteadyCameraController,FixedCameraController,CAMERA_IDS,blendCameraPoses} from '../src/viewCameras.js';
import {MacroDriftEngine} from '../src/engine.js';
const makeCar=(x=0,z=0,yaw=0,speed=0)=>({x,y:0,z,yaw,speed,boost:false});
test('four distinct camera controller classes own independent state',()=>{
 const cams=[new ActionCameraController(),new CloseCameraController(),new SteadyCameraController(),new FixedCameraController()];
 assert.deepEqual(CAMERA_IDS,['action','close','steady','fixed']);
 assert.equal(new Set(cams.map(c=>c.constructor)).size,4);
 assert.notEqual(cams[0],cams[1]);assert.notEqual(cams[1],cams[2]);assert.notEqual(cams[2],cams[3]);
 for(const c of cams){const p=c.update(1/60,makeCar());for(const n of [p.position.x,p.position.y,p.position.z,p.target.x,p.target.y,p.target.z,p.fov])assert.ok(Number.isFinite(n));}
});
test('Close frames nearer than Action; Steady and Fixed have stable level horizons',()=>{
 const a=new ActionCameraController().update(1/60,makeCar()),c=new CloseCameraController().update(1/60,makeCar());
 assert.ok(Math.hypot(c.position.x,c.position.y,c.position.z)<Math.hypot(a.position.x,a.position.y,a.position.z));
 const s=new SteadyCameraController().update(1/60,makeCar()),f=new FixedCameraController().update(1/60,makeCar());
 assert.equal(s.roll,0);assert.equal(f.roll,0);
});
test('Fixed camera retains its world heading while car rotates across the frame',()=>{
 const fixed=new FixedCameraController();fixed.update(1/60,makeCar(0,0,0));
 const first=fixed.update(1/60,makeCar(0,0,0));
 const turned=fixed.update(1/60,makeCar(0,0,Math.PI/2));
 assert.equal(turned.position.x,first.position.x);assert.equal(turned.position.z,first.position.z);
 assert.deepEqual(turned.target,first.target,'fixed view orientation stays world-locked');
});
test('switching controller does not mutate the player engine or controls',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});const before=engine.snapshot();
 const cams={action:new ActionCameraController(),close:new CloseCameraController(),steady:new SteadyCameraController(),fixed:new FixedCameraController()};
 for(const id of CAMERA_IDS)cams[id].update(1/60,{x:engine.x,y:0,z:engine.z,yaw:engine.yaw,speed:engine.speed});
 const after=engine.snapshot();assert.equal(after.x,before.x);assert.equal(after.z,before.z);assert.equal(after.yaw,before.yaw);
});
test('main and settings expose the four independent camera controllers',async()=>{
 const {readFileSync}=await import('node:fs');const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const id of CAMERA_IDS){assert.match(main,new RegExp(id+':new .*CameraController'));assert.match(html,new RegExp('data-race-camera="'+id+'"'));}
 assert.match(main,/cameraControllers\[raceCameraMode\]\.update/);
 assert.doesNotMatch(main,/DynamicChaseCamera|CockpitPOVCamera|AdaptiveCinematicCamera|AdaptiveActionCamera/);
});

test('legacy camera directors, glance controls and cinematic letterbox are removed',async()=>{
 const {readFileSync,existsSync}=await import('node:fs');
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const classic=readFileSync(new URL('../classic-race.html',import.meta.url),'utf8');
 for(const file of ['adaptiveActionCamera.js','adaptiveCinematicCamera.js','cockpitPOVCamera.js','dynamicChaseCamera.js']) assert.equal(existsSync(new URL('../src/'+file,import.meta.url)),false,file+' must be deleted');
 for(const obsolete of ['cameraOccluders','lookLeftBtn','lookBackBtn','lookRightBtn','cinematic-mode','DynamicChaseCamera','CockpitPOVCamera','AdaptiveCinematicCamera','AdaptiveActionCamera']) assert.equal(main.includes(obsolete),false,'main must not reference '+obsolete);
 assert.equal(css.includes('camera-glance-controls'),false); assert.equal(css.includes('cinematic-mode'),false);
 for(const html of [index,classic]) { for(const id of ['action','close','steady','fixed']) assert.ok(html.includes('data-race-camera="'+id+'"')); assert.ok(html.includes('camera-legacy-cleanup-2')); }
});

test('camera angle switching blends the old and new independent poses without snapping',()=>{
 const from=new ActionCameraController().update(1/60,makeCar());
 const to=new CloseCameraController().update(1/60,makeCar(2,0,Math.PI/2));
 const start=blendCameraPoses(from,to,0),middle=blendCameraPoses(from,to,.5),end=blendCameraPoses(from,to,1);
 assert.deepEqual(start,from);assert.deepEqual(end,to);
 assert.ok(middle.position.x>Math.min(from.position.x,to.position.x));
 assert.ok(middle.position.x<Math.max(from.position.x,to.position.x));
 assert.ok(middle.fov>Math.min(from.fov,to.fov)&&middle.fov<Math.max(from.fov,to.fov));
});
test('all four cameras stay finite through live throttle, reverse, cornering, drift and boost simulation',()=>{
 const engine=new MacroDriftEngine();engine.reset({x:0,z:0,yaw:0});
 const cams=[new ActionCameraController(),new CloseCameraController(),new SteadyCameraController(),new FixedCameraController()];
 let sim;
 for(let i=0;i<2400;i++){
  const phase=i%600;
  const input=phase<150?{throttle:1}:phase<300?{throttle:1,steer:.85,handbrake:true}:phase<420?{reverse:true,throttle:.8,steer:-.5}:{throttle:1,steer:-.7,boost:true};
  sim=engine.step(1/60,input);
  const car={x:sim.x,y:sim.bodyHeight||0,z:sim.z,yaw:sim.yaw,speed:sim.speed,boost:sim.boostActive};
  for(const c of cams){
   const p=c.update(1/60,car);
   for(const v of [p.position.x,p.position.y,p.position.z,p.target.x,p.target.y,p.target.z,p.up.x,p.up.y,p.up.z,p.fov])assert.ok(Number.isFinite(v));
   assert.ok(p.fov>=50&&p.fov<=85);
   assert.ok(p.position.y>=.35,'camera must stay above road level');
  }
 }
 assert.ok(Math.abs(sim.distance)>0,'simulation must exercise real player-engine motion');
});
test('impact shake is local to each camera and decays without unbounded displacement',()=>{
 const a=new ActionCameraController(),b=new ActionCameraController();
 a.triggerImpact(.8);
 const car=makeCar();const p0=a.update(1/60,car),q0=b.update(1/60,car);
 assert.notDeepEqual(p0.position,q0.position,'only the impacted controller receives trauma');
 let p=p0;for(let i=0;i<240;i++)p=a.update(1/60,car);
 const q=b.update(1/60,car);
 assert.ok(Math.abs(p.position.x-q.position.x)<.02);
 assert.ok(Math.abs(p.position.y-q.position.y)<.02);
});
test('camera switching is a no-op for the active controller and pose blending clamps invalid alpha',()=>{
 const a=new ActionCameraController();const car=makeCar();
 const first=a.update(1/60,car);const same=blendCameraPoses(first,first,2);
 assert.deepEqual(same,first);
 const invalid=blendCameraPoses(first,first,NaN);
 assert.deepEqual(invalid,first);
});

test('Fixed camera follows car translation while keeping a world-anchored viewing vector',()=>{
 const fixed=new FixedCameraController();
 const initial=fixed.update(1/60,makeCar(0,0,0));
 let moved;
 for(let i=0;i<120;i++)moved=fixed.update(1/60,makeCar(12,4,0));
 assert.ok(moved.position.x>initial.position.x+8,'camera must follow the car rather than remain at its spawn point');
 assert.ok(moved.position.z>initial.position.z+2,'camera must follow translation on both world axes');
 const direction=p=>({x:p.target.x-p.position.x,z:p.target.z-p.position.z});
 const before=direction(moved);
 let turned;
 for(let i=0;i<120;i++)turned=fixed.update(1/60,makeCar(12,4,Math.PI/2));
 const after=direction(turned);
 assert.ok(Math.abs(after.x-before.x)<1e-9,'camera world heading must not rotate with vehicle yaw');
 assert.ok(Math.abs(after.z-before.z)<1e-9,'camera world heading must not rotate with vehicle yaw');
 assert.ok(Math.abs(turned.position.x-moved.position.x)<1e-9,'vehicle turning in place must not move the camera anchor');
});
test('each follow camera independently damps its own position and aim point',()=>{
 for(const Controller of [ActionCameraController,CloseCameraController,SteadyCameraController]){
  const camera=new Controller();
  const first=camera.update(1/60,makeCar());
  const next=camera.update(1/60,makeCar(15,8,Math.PI/2));
  assert.notDeepEqual(next.position,first.position,'camera position must begin tracking smoothly');
  assert.notDeepEqual(next.target,first.target,'aim point must have independent tracking state');
  assert.ok(Math.hypot(next.target.x-first.target.x,next.target.z-first.target.z)<15,'aim point must ease rather than snap to the car');
 }
});
