import test from 'node:test';
import assert from 'node:assert/strict';
import {bindPCVehicleReflectionMaterials,configurePCVehicleReflections,createPCVehicleReflectionState,disposePCVehicleReflections,getPCVehicleReflectionProfile,stepPCVehicleReflections} from '../src/pcVehicleReflections.js';
class Vector{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;}}
function fixture(){
 let disposed=0,updates=0;
 class Target{constructor(size,options){this.size=size;this.options=options;this.texture={};}dispose(){disposed++;}}
 class CubeCamera{constructor(near,far,target){this.near=near;this.far=far;this.target=target;this.position=new Vector();this.parent=null;}update(renderer,scene){updates++;this.updatedScene=scene;}}
 const THREE={WebGLCubeRenderTarget:Target,CubeCamera,HalfFloatType:1,LinearMipmapLinearFilter:2,SRGBColorSpace:'srgb'};
 const scene={children:[],add(o){this.children.push(o);o.parent=this;},remove(o){this.children=this.children.filter(x=>x!==o);o.parent=null;}};
 const renderer={shadowMap:{autoUpdate:true}};
 const paint={isMeshPhysicalMaterial:true,metalness:.8,clearcoat:.9,envMapIntensity:1.15,userData:{},needsUpdate:false};
 const rubber={isMeshPhysicalMaterial:true,metalness:0,clearcoat:0,envMapIntensity:1,userData:{}};
 const car={position:new Vector(3,0,5),quaternion:{x:0,y:0,z:0,w:1},visible:true,materials:[paint,rubber],traverse(fn){fn({material:paint});fn({material:rubber});}};
 return {THREE,scene,renderer,car,paint,rubber,get disposed(){return disposed;},get updates(){return updates;}};
}
test('PC reflection tiers scale resolution and refresh cost',()=>{
 assert.ok(getPCVehicleReflectionProfile('ultra').resolution>getPCVehicleReflectionProfile('high').resolution);
 assert.ok(getPCVehicleReflectionProfile('high').resolution>getPCVehicleReflectionProfile('standard').resolution);
 assert.ok(getPCVehicleReflectionProfile('ultra').interval<getPCVehicleReflectionProfile('standard').interval);
});
test('probe configuration binds reflections only to reflective physical materials',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 configurePCVehicleReflections(state,{...f,profile:getPCVehicleReflectionProfile('high')});
 assert.equal(state.target.size,128);assert.equal(f.paint.envMap,state.target.texture);
 assert.equal(f.rubber.envMap,undefined);assert.equal(f.paint.envMapIntensity,1.15*.88);
 assert.equal(state.camera.position.y,.85);assert.equal(state.active,true);
});
test('reflection captures are throttled and restore car visibility',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 configurePCVehicleReflections(state,{...f,profile:{...getPCVehicleReflectionProfile('standard'),interval:.2}});
 state.elapsed=0;
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:f.renderer,car:f.car}),false);
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:f.renderer,car:f.car}),true);
 assert.equal(f.updates,1);assert.equal(f.car.visible,true);assert.equal(f.renderer.shadowMap.autoUpdate,true);
});
test('probe disposal removes camera and releases cube target',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 configurePCVehicleReflections(state,{...f,profile:getPCVehicleReflectionProfile('standard')});
 disposePCVehicleReflections(state);
 assert.equal(state.active,false);assert.equal(state.camera,null);assert.equal(f.scene.children.length,0);assert.equal(f.disposed,1);
});
test('failed cube capture restores vehicle visibility',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 configurePCVehicleReflections(state,{...f,profile:{...getPCVehicleReflectionProfile('standard'),interval:.1}});
 state.camera.update=()=>{assert.equal(f.renderer.shadowMap.autoUpdate,false);throw new Error('gpu failure');};
 assert.throws(()=>stepPCVehicleReflections(state,{dt:.1,renderer:f.renderer,car:f.car}),/gpu failure/);
 assert.equal(f.car.visible,true);
});

test('stationary vehicles skip redundant captures until the idle refresh interval',()=>{
 const fixtureState=fixture(),state=createPCVehicleReflectionState();
 const profile={...getPCVehicleReflectionProfile('standard'),interval:.1,idleRefreshInterval:.3,movementThreshold:.5};
 configurePCVehicleReflections(state,{...fixtureState,profile});
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:fixtureState.renderer,car:fixtureState.car}),true);
 assert.equal(fixtureState.updates,1);
 for(let i=0;i<2;i++)assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:fixtureState.renderer,car:fixtureState.car}),false);
 assert.equal(fixtureState.updates,1);
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:fixtureState.renderer,car:fixtureState.car}),true);
 assert.equal(fixtureState.updates,2);
});
test('moving the car beyond the capture threshold refreshes reflections at the next interval',()=>{
 const fixtureState=fixture(),state=createPCVehicleReflectionState();
 const profile={...getPCVehicleReflectionProfile('high'),interval:.1,idleRefreshInterval:9,movementThreshold:.4};
 configurePCVehicleReflections(state,{...fixtureState,profile});
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:fixtureState.renderer,car:fixtureState.car}),true);
 fixtureState.car.position.x+=.5;
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:fixtureState.renderer,car:fixtureState.car}),true);
 assert.equal(fixtureState.updates,2);
 assert.equal(state.lastCapturePosition.x,fixtureState.car.position.x);
});

test('probe disposal restores original material environment maps and intensities',()=>{
 const f=fixture(),state=createPCVehicleReflectionState(),originalEnv={id:'artist-authored-env'};
 f.paint.envMap=originalEnv;
 configurePCVehicleReflections(state,{...f,profile:getPCVehicleReflectionProfile('high')});
 assert.equal(f.paint.envMap,state.target.texture);
 disposePCVehicleReflections(state);
 assert.equal(f.paint.envMap,originalEnv);
 assert.equal(f.paint.envMapIntensity,1.15);
 assert.equal(f.paint.needsUpdate,true);
});
test('probe disposal restores materials bound after a vehicle swap too',()=>{
 const f=fixture(),state=createPCVehicleReflectionState(),secondMaterial={isMeshPhysicalMaterial:true,metalness:.7,clearcoat:.8,envMapIntensity:.65,envMap:{id:'second-original'},userData:{}};
 configurePCVehicleReflections(state,{...f,profile:getPCVehicleReflectionProfile('standard')});
 const secondCar={traverse(fn){fn({material:secondMaterial});}};
 bindPCVehicleReflectionMaterials(state,secondCar);
 const probeTexture=state.target.texture;
 assert.equal(secondMaterial.envMap,probeTexture);
 disposePCVehicleReflections(state);
 assert.equal(secondMaterial.envMap.id,'second-original');
 assert.equal(secondMaterial.envMapIntensity,.65);
});
test('rotation-only vehicle movement refreshes the reflection probe',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 const profile={...getPCVehicleReflectionProfile('high'),interval:.1,idleRefreshInterval:9,rotationThreshold:.08};
 configurePCVehicleReflections(state,{...f,profile});
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:f.renderer,car:f.car}),true);
 f.car.quaternion.y=Math.sin(.12/2);f.car.quaternion.w=Math.cos(.12/2);
 assert.equal(stepPCVehicleReflections(state,{dt:.1,renderer:f.renderer,car:f.car}),true);
 assert.equal(f.updates,2);
 assert.ok(state.lastCaptureQuaternion.y>0);
});


test('reflection teardown continues after camera removal throws and releases all other resources',()=>{
 const f=fixture(),state=createPCVehicleReflectionState(),originalEnv={id:'restore-me'};
 f.paint.envMap=originalEnv;
 configurePCVehicleReflections(state,{...f,profile:getPCVehicleReflectionProfile('high')});
 const target=state.target;
 let targetDisposals=0;
 target.dispose=()=>{targetDisposals++;};
 f.scene.remove=()=>{throw new Error('camera removal failed');};
 assert.throws(()=>disposePCVehicleReflections(state),/camera removal failed/);
 assert.equal(targetDisposals,1);
 assert.equal(f.paint.envMap,originalEnv);
 assert.equal(f.paint.envMapIntensity,1.15);
 assert.equal(state.active,false);
 assert.equal(state.camera,null);
 assert.equal(state.target,null);
 assert.equal(state.materialBindings.size,0);
 assert.equal(disposePCVehicleReflections(state),true);
});

test('reflection teardown still disposes cube target when a material restore throws',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 configurePCVehicleReflections(state,{...f,profile:getPCVehicleReflectionProfile('standard')});
 const target=state.target;
 let targetDisposals=0;
 target.dispose=()=>{targetDisposals++;};
 const broken={isMeshPhysicalMaterial:true,metalness:.9,envMapIntensity:1,needsUpdate:false};
 Object.defineProperty(broken,'envMap',{get(){return null;},set(){throw new Error('material restore failed');}});
 state.materialBindings.set(broken,{envMap:null,envMapIntensity:1});
 assert.throws(()=>disposePCVehicleReflections(state),/material restore failed/);
 assert.equal(targetDisposals,1);
 assert.equal(state.active,false);
 assert.equal(state.target,null);
 assert.equal(state.materialBindings.size,0);
});


test('reflection capture restores shadow updates even when vehicle visibility restoration throws',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 configurePCVehicleReflections(state,{...f,profile:{...getPCVehicleReflectionProfile('standard'),interval:.1}});
 let visible=true,shadowAutoUpdate=true,shadowRestoreAttempts=0;
 Object.defineProperty(f.car,'visible',{get(){return visible;},set(value){if(value===true)throw new Error('visibility restore failed');visible=value;},configurable:true});
 Object.defineProperty(f.renderer.shadowMap,'autoUpdate',{get(){return shadowAutoUpdate;},set(value){if(value===true)shadowRestoreAttempts++;shadowAutoUpdate=value;},configurable:true});
 assert.throws(()=>stepPCVehicleReflections(state,{dt:.1,renderer:f.renderer,car:f.car}),/visibility restore failed/);
 assert.equal(visible,false);
 assert.equal(shadowAutoUpdate,true);
 assert.equal(shadowRestoreAttempts,1);
});

test('reflection capture preserves the GPU error while attempting both state restorations',()=>{
 const f=fixture(),state=createPCVehicleReflectionState();
 configurePCVehicleReflections(state,{...f,profile:{...getPCVehicleReflectionProfile('standard'),interval:.1}});
 let visible=true,shadowAutoUpdate=true,shadowRestoreAttempts=0;
 Object.defineProperty(f.car,'visible',{get(){return visible;},set(value){if(value===true)throw new Error('visibility restore failed');visible=value;},configurable:true});
 Object.defineProperty(f.renderer.shadowMap,'autoUpdate',{get(){return shadowAutoUpdate;},set(value){if(value===true)shadowRestoreAttempts++;shadowAutoUpdate=value;},configurable:true});
 state.camera.update=()=>{throw new Error('capture GPU failure');};
 assert.throws(()=>stepPCVehicleReflections(state,{dt:.1,renderer:f.renderer,car:f.car}),/capture GPU failure/);
 assert.equal(shadowAutoUpdate,true);
 assert.equal(shadowRestoreAttempts,1);
});
