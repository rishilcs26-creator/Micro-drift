import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ActionCameraController,CloseCameraController,SteadyCameraController,FixedCameraController,CAMERA_IDS} from '../src/viewCameras.js';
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
