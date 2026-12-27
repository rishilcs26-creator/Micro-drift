// Backend-neutral physics boundary for the full-scale migration.
// This module deliberately imports no physics engine and no Three.js code.
// A selected backend owns world contacts and rigid-body integration; the
// Macro Drift vehicle model remains responsible for wheel/tyre forces.
const REQUIRED_METHODS=[
 'initializeWorld','stepFixed','createStaticCollider','createDynamicBody',
 'setBodyPose','getBodyState','applyForceAtPoint','castRay','dispose'
];

export function validatePhysicsBackend(backend){
 const errors=[];
 if(!backend||typeof backend!=='object')return {valid:false,errors:['backend must be an object']};
 for(const method of REQUIRED_METHODS)if(typeof backend[method]!=='function')errors.push(`backend.${method} must be a function`);
 return {valid:errors.length===0,errors};
}

export function createPhysicsBackendAdapter(backend){
 const validation=validatePhysicsBackend(backend);
 if(!validation.valid)throw new TypeError(validation.errors.join('; '));
 let initialized=false;
 let disposed=false;
 const assertReady=()=>{if(disposed)throw new Error('Physics backend adapter is disposed.');if(!initialized)throw new Error('Physics backend adapter is not initialized.');};
 return Object.freeze({
  async initializeWorld(config={}){
   if(disposed)throw new Error('Physics backend adapter is disposed.');
   if(initialized)throw new Error('Physics backend adapter is already initialized.');
   await backend.initializeWorld(config);initialized=true;
  },
  stepFixed(dtSeconds){assertReady();if(!(Number.isFinite(dtSeconds)&&dtSeconds>0))throw new RangeError('Fixed timestep must be positive and finite.');return backend.stepFixed(dtSeconds);},
  createStaticCollider(spec){assertReady();return backend.createStaticCollider(spec);},
  createDynamicBody(spec){assertReady();return backend.createDynamicBody(spec);},
  setBodyPose(id,pose){assertReady();return backend.setBodyPose(id,pose);},
  getBodyState(id){assertReady();return backend.getBodyState(id);},
  applyForceAtPoint(id,force,worldPoint){assertReady();return backend.applyForceAtPoint(id,force,worldPoint);},
  castRay(origin,direction,maxDistance,filter){assertReady();return backend.castRay(origin,direction,maxDistance,filter);},
  async dispose(){if(disposed)return;if(initialized)await backend.dispose();disposed=true;initialized=false;}
 });
}

/**
 * Frame-rate-independent accumulator. Call advance(frameDeltaSeconds, stepFn)
 * once per render frame. The callback receives fixed dt; no render delta ever
 * reaches the physics backend. Excess catch-up work is capped intentionally.
 */
export function createFixedStepClock({
 fixedStepSeconds=1/120,maxFrameDeltaSeconds=.25,maxSubsteps=8
}={}){
 if(!(Number.isFinite(fixedStepSeconds)&&fixedStepSeconds>0))throw new RangeError('fixedStepSeconds must be positive.');
 if(!(Number.isFinite(maxFrameDeltaSeconds)&&maxFrameDeltaSeconds>=fixedStepSeconds))throw new RangeError('maxFrameDeltaSeconds must be at least one fixed step.');
 if(!Number.isInteger(maxSubsteps)||maxSubsteps<1)throw new RangeError('maxSubsteps must be a positive integer.');
 let accumulator=0,simulationTimeSeconds=0,totalSteps=0;
 return Object.freeze({
  advance(frameDeltaSeconds,stepFn){
   if(typeof stepFn!=='function')throw new TypeError('stepFn must be a function.');
   const raw=Number.isFinite(frameDeltaSeconds)?Math.max(0,frameDeltaSeconds):0;
   const accepted=Math.min(raw,maxFrameDeltaSeconds);
   let dropped=Math.max(0,raw-accepted);
   accumulator+=accepted;
   let steps=0;
   while(accumulator+1e-12>=fixedStepSeconds&&steps<maxSubsteps){
    stepFn(fixedStepSeconds);
    accumulator-=fixedStepSeconds;
    simulationTimeSeconds+=fixedStepSeconds;
    totalSteps++;steps++;
   }
   // The epsilon in the step condition can consume a value that is only
   // microscopically below one step. Never expose a negative interpolation
   // remainder to render code.
   if(accumulator<0)accumulator=0;
   if(accumulator>=fixedStepSeconds){
    const retained=accumulator%fixedStepSeconds;
    dropped+=accumulator-retained;
    accumulator=retained;
   }
   return Object.freeze({
    steps,alpha:accumulator/fixedStepSeconds,
    simulationTimeSeconds,totalSteps,droppedTimeSeconds:dropped
   });
  },
  reset(){accumulator=0;simulationTimeSeconds=0;totalSteps=0;},
  getState(){return Object.freeze({accumulatorSeconds:accumulator,simulationTimeSeconds,totalSteps});}
 });
}
