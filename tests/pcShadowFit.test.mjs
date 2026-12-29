import test from 'node:test';
import assert from 'node:assert/strict';
import {createPCShadowFitState,fitPCShadowToCamera,stepPCShadowFit} from '../src/pcShadowFit.js';
class Vec3{
 constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}
}
function fixture(){
 const camera={position:new Vec3(0,4,10),quaternion:{x:0,y:0,z:0,w:1},fov:68,aspect:16/9,updateMatrixWorld(){}};
 const shadowCamera={updateProjectionMatrix(){this.updated=true;}};
 const light={position:new Vec3(-380,520,300),target:{position:new Vec3(0,0,0),updateMatrixWorld(){}},shadow:{camera:shadowCamera,needsUpdate:false},updateMatrixWorld(){}};
 return {camera,light,profile:{shadowMapSize:4096}};
}
test('PC shadow fitting encloses the camera near and far frustum slices',()=>{
 const f=fixture(),result=fitPCShadowToCamera(f);
 assert.ok(result.bounds.left<result.bounds.right);
 assert.ok(result.bounds.bottom<result.bounds.top);
 assert.ok(result.shadowFar>result.shadowNear);
 assert.equal(f.light.shadow.camera.updated,true);
 assert.equal(f.light.shadow.needsUpdate,true);
 assert.ok(Number.isFinite(f.light.position.x)&&Number.isFinite(f.light.position.y)&&Number.isFinite(f.light.position.z));
});
test('shadow fitting snaps the camera centre to shadow texels',()=>{
 const f=fixture(),a=fitPCShadowToCamera(f),b=fitPCShadowToCamera(f);
 assert.ok(Math.abs(a.center.x-b.center.x)<1e-8);
 assert.ok(Math.abs(a.center.y-b.center.y)<1e-8);
 assert.ok(Math.abs(a.center.z-b.center.z)<1e-8);
 assert.ok(a.texelX>0&&a.texelY>0);
});
test('PC shadow fit updates are throttled and can be forced by elapsed time',()=>{
 const f=fixture(),state=createPCShadowFitState(.12);state.elapsed=0;
 assert.equal(stepPCShadowFit(state,{...f,dt:.04}),false);
 assert.equal(state.updates,0);
 assert.equal(stepPCShadowFit(state,{...f,dt:.08}),true);
 assert.equal(state.updates,1);
});
test('invalid camera or directional light fails safely',()=>assert.throws(()=>fitPCShadowToCamera({camera:{},light:{},profile:{}}),/required/));

test('non-finite camera projection and shadow settings fall back to bounded values',()=>{
 const f=fixture();f.camera.fov=Infinity;f.camera.aspect=NaN;
 const result=fitPCShadowToCamera({...f,padding:Infinity,nearDistance:NaN,farDistance:Infinity});
 assert.ok(Number.isFinite(result.texelX)&&Number.isFinite(result.texelY));
 assert.ok(Number.isFinite(result.bounds.left)&&Number.isFinite(result.bounds.right));
 assert.ok(result.bounds.left<result.bounds.right&&result.bounds.bottom<result.bounds.top);
 assert.ok(Number.isFinite(result.shadowFar));
});
test('camera quaternion is normalized and invalid camera transforms are rejected',()=>{
 const f=fixture();f.camera.quaternion={x:0,y:0,z:0,w:2};
 const result=fitPCShadowToCamera(f);assert.ok(Number.isFinite(result.center.z));
 f.camera.quaternion={x:NaN,y:0,z:0,w:1};
 assert.throws(()=>fitPCShadowToCamera(f),/quaternion/);
 f.camera.quaternion={x:0,y:0,z:0,w:1};f.camera.position.x=Infinity;
 assert.throws(()=>fitPCShadowToCamera(f),/position/);
});
test('non-finite sun direction is rejected rather than contaminating shadow bounds',()=>{
 const f=fixture();f.light.position.x=Infinity;
 assert.throws(()=>fitPCShadowToCamera(f),/direction/);
});

test('invalid timestep samples cannot poison shadow-fit scheduling state',()=>{
 const f=fixture(),state=createPCShadowFitState(.12);state.elapsed=0;
 assert.equal(stepPCShadowFit(state,{...f,dt:NaN}),false);
 assert.equal(state.elapsed,0);
 assert.equal(stepPCShadowFit(state,{...f,dt:Infinity}),false);
 assert.equal(state.elapsed,0);
 assert.equal(stepPCShadowFit(state,{...f,dt:.1}),false);
 assert.equal(state.elapsed,.1);
 assert.equal(stepPCShadowFit(state,{...f,dt:.04}),true);
 assert.equal(state.updates,1);
});
test('corrupt scheduler state is recovered to a bounded finite interval',()=>{
 const f=fixture(),state=createPCShadowFitState(NaN);state.interval=Infinity;state.elapsed=NaN;
 assert.equal(stepPCShadowFit(state,{...f,dt:.1}),false);
 assert.equal(state.interval,.12);
 assert.equal(state.elapsed,.1);
 assert.equal(stepPCShadowFit(null,{...f,dt:.1}),false);
});

test('shadow map resolution is normalized to an integer within hardware-safe bounds',()=>{
 const f=fixture();
 const fractional=fitPCShadowToCamera({...f,profile:{shadowMapSize:4096.6}});
 assert.equal(fractional.mapSize,4097);
 assert.ok(Math.abs(fractional.texelX-(fractional.bounds.right-fractional.bounds.left)/4097)<1e-8);
 const invalid=fitPCShadowToCamera({...f,profile:{shadowMapSize:Infinity}});
 assert.equal(invalid.mapSize,2048);
 const oversized=fitPCShadowToCamera({...f,profile:{shadowMapSize:1e9}});
 assert.equal(oversized.mapSize,16384);
});
