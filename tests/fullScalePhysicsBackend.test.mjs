import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePhysicsBackend,createPhysicsBackendAdapter,createFixedStepClock} from '../src/fullScalePhysicsBackend.js';

const makeBackend=()=>{
 const calls=[];
 const backend={
  async initializeWorld(config){calls.push(['initializeWorld',config]);},
  stepFixed(dt){calls.push(['stepFixed',dt]);},
  createStaticCollider(spec){calls.push(['createStaticCollider',spec]);return 'static-1';},
  createDynamicBody(spec){calls.push(['createDynamicBody',spec]);return 'body-1';},
  setBodyPose(id,pose){calls.push(['setBodyPose',id,pose]);},
  getBodyState(id){calls.push(['getBodyState',id]);return {id,awake:true};},
  applyForceAtPoint(id,force,point){calls.push(['applyForceAtPoint',id,force,point]);},
  castRay(origin,direction,distance,filter){calls.push(['castRay',origin,direction,distance,filter]);return null;},
  async dispose(){calls.push(['dispose']);}
 };
 return {backend,calls};
};

test('backend contract reports missing methods without importing a backend',()=>{
 assert.equal(validatePhysicsBackend({}).valid,false);
 assert.deepEqual(validatePhysicsBackend(null).errors,['backend must be an object']);
 const {backend}=makeBackend();
 assert.deepEqual(validatePhysicsBackend(backend),{valid:true,errors:[]});
});

test('adapter enforces initialization and forwards calls to exactly one backend',async()=>{
 const {backend,calls}=makeBackend();
 const adapter=createPhysicsBackendAdapter(backend);
 assert.throws(()=>adapter.stepFixed(1/120),/not initialized/);
 await adapter.initializeWorld({gravityY:-9.81});
 adapter.stepFixed(1/120);
 assert.equal(adapter.createStaticCollider({shape:'plane'}),'static-1');
 assert.equal(adapter.createDynamicBody({massKg:1200}),'body-1');
 adapter.setBodyPose('body-1',{x:0,y:1,z:0});
 assert.deepEqual(adapter.getBodyState('body-1'),{id:'body-1',awake:true});
 adapter.applyForceAtPoint('body-1',{x:1,y:0,z:0},{x:0,y:0,z:0});
 assert.equal(adapter.castRay({x:0,y:1,z:0},{x:0,y:-1,z:0},10),null);
 assert.equal(calls.filter(c=>c[0]==='stepFixed').length,1);
 await adapter.dispose();
 assert.equal(calls.filter(c=>c[0]==='dispose').length,1);
 assert.throws(()=>adapter.stepFixed(1/120),/disposed/);
});

test('adapter rejects malformed backends and invalid fixed steps',async()=>{
 assert.throws(()=>createPhysicsBackendAdapter({}),TypeError);
 const {backend}=makeBackend();const adapter=createPhysicsBackendAdapter(backend);
 await adapter.initializeWorld();
 assert.throws(()=>adapter.stepFixed(0),/positive and finite/);
 assert.throws(()=>adapter.stepFixed(Infinity),/positive and finite/);
});

test('fixed-step clock converts different render frame groupings to equal simulation steps',()=>{
 const a=createFixedStepClock({fixedStepSeconds:1/120,maxSubsteps:20});
 const b=createFixedStepClock({fixedStepSeconds:1/120,maxSubsteps:20});
 let aSteps=0,bSteps=0;
 for(let i=0;i<60;i++)a.advance(1/60,()=>aSteps++);
 for(let i=0;i<120;i++)b.advance(1/120,()=>bSteps++);
 assert.equal(aSteps,120);assert.equal(bSteps,120);
 assert.equal(a.getState().totalSteps,b.getState().totalSteps);
 assert.ok(Math.abs(a.getState().simulationTimeSeconds-1)<1e-9);
 assert.ok(Math.abs(b.getState().simulationTimeSeconds-1)<1e-9);
});

test('fixed-step clock caps catch-up work and accounts for discarded time',()=>{
 const clock=createFixedStepClock({fixedStepSeconds:1/120,maxFrameDeltaSeconds:.25,maxSubsteps:4});
 let steps=0;
 const result=clock.advance(1,()=>steps++);
 assert.equal(steps,4);
 assert.equal(result.steps,4);
 assert.ok(result.droppedTimeSeconds>0);
 assert.ok(result.alpha>=0&&result.alpha<1);
});

test('fixed-step clock clamps negative and non-finite frame deltas safely',()=>{
 const clock=createFixedStepClock();
 assert.equal(clock.advance(-1,()=>{}).steps,0);
 assert.equal(clock.advance(Infinity,()=>{}).steps,0);
 assert.equal(clock.advance(NaN,()=>{}).steps,0);
});

test('fixed-step clock rejects invalid configuration and callbacks',()=>{
 assert.throws(()=>createFixedStepClock({fixedStepSeconds:0}),RangeError);
 assert.throws(()=>createFixedStepClock({maxSubsteps:0}),RangeError);
 const clock=createFixedStepClock();
 assert.throws(()=>clock.advance(1/60,null),TypeError);
});

test('fixed-step clock reset clears accumulated and simulated time',()=>{
 const clock=createFixedStepClock();
 clock.advance(1/60,()=>{});
 clock.reset();
 assert.deepEqual(clock.getState(),{accumulatorSeconds:0,simulationTimeSeconds:0,totalSteps:0});
});


test('fixed-step clock never exposes a negative remainder near a step boundary',()=>{
 const clock=createFixedStepClock({fixedStepSeconds:.1,maxFrameDeltaSeconds:1,maxSubsteps:10});
 const result=clock.advance(.1-5e-13,()=>{});
 assert.equal(result.steps,1);
 assert.equal(clock.getState().accumulatorSeconds,0);
 assert.equal(result.alpha,0);
 assert.ok(result.alpha>=0&&result.alpha<1);
});
