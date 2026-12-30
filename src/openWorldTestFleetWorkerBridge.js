const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const round=value=>Number.isFinite(value)?Number(value.toFixed(3)):0;

export function createOpenWorldTestFleetWorker(config){
 if(!config||!Array.isArray(config.plan))throw new TypeError('Worker fleet configuration requires a route plan');
 let worker=null,ready=false,busy=false,pendingSeconds=0,droppedSeconds=0,lastFrameTimeMs=0;
 let report=null,vehicles=[],fallback=null,fallbackEnvironment=null,fallbackReady=false,fallbackPromise=null,fallbackReason=null,fallbackElapsedSeconds=0,lastFallbackSnapshotSeconds=0;
 const snapshotStats={lastMs:0,totalMs:0,maxMs:0,count:0};
 const clockNow=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
 let startupStage='bridge-created',startupStartedAt=clockNow(),startupError=null,workerStageElapsedMs=0;
 const startupPhaseTimings={environmentMs:null,fleetMs:null};
 const pendingLimit=.75;
 const decorate=source=>{const startupElapsedMs=Math.max(0,clockNow()-startupStartedAt),mode=fallbackReady?'main-thread-fallback':fallbackPromise?'fallback-starting':ready?'worker':worker?'worker-starting':startupError?'failed':'starting';return {...(source||{mapId:config.options?.mapId||'unknown',startupOnly:true}),execution:{mode,stage:startupStage,startupElapsedMs:round(startupElapsedMs),workerStageElapsedMs:round(workerStageElapsedMs),startupSlow:!ready&&!fallbackReady&&startupElapsedMs>=10000,startupError,fallbackReason,phaseTimings:{...startupPhaseTimings},pendingSeconds:round(pendingSeconds),droppedSeconds:round(droppedSeconds)}};};
 const snapshot=data=>{if(data?.report)report=data.report;if(Array.isArray(data?.vehicles))vehicles=data.vehicles;};
 const refreshFallbackSnapshot=()=>{if(!fallbackReady||!fallback)return;const started=clockNow();report=fallback.getReport();vehicles=fallback.getVehicles();const ms=Math.max(0,clockNow()-started);snapshotStats.lastMs=ms;snapshotStats.totalMs+=ms;snapshotStats.maxMs=Math.max(snapshotStats.maxMs,ms);snapshotStats.count++;report.performance.snapshotMs=round(ms);report.performance.meanSnapshotMs=round(snapshotStats.totalMs/snapshotStats.count);report.performance.maxSnapshotMs=round(snapshotStats.maxMs);report.performance.snapshotCount=snapshotStats.count;lastFallbackSnapshotSeconds=fallbackElapsedSeconds;};
 const flushFallback=()=>{
  if(!fallbackReady||!fallback||pendingSeconds<=.001)return;
  const dt=Math.min(.05,pendingSeconds);pendingSeconds-=dt;
  fallback.step(dt,{bounds:{...(config.bounds||{}),colliders:config.staticColliders||{segments:[],circles:[]}},surfaceAt:fallbackEnvironment.surfaceAt,terrainHeightAt:fallbackEnvironment.terrainHeightAt,frameTimeMs:lastFrameTimeMs,returnVehicles:false});
  fallbackElapsedSeconds+=dt;
  if(fallbackElapsedSeconds-lastFallbackSnapshotSeconds>=1)refreshFallbackSnapshot();
 };
 const startFallback=reason=>{
  if(fallbackPromise)return fallbackPromise;
  fallbackReason=String(reason||'Worker unavailable').slice(0,180);startupStage='fallback-loading-modules';
  fallbackPromise=Promise.all([import('./openWorldTestFleet.js?v=qa-startup-progress-telemetry-1'),import('./openWorldFleetEnvironment.js?v=qa-startup-progress-telemetry-1')]).then(([fleetModule,environmentModule])=>{
   startupStage='fallback-building-environment';let phaseStarted=clockNow();fallbackEnvironment=environmentModule.createOpenWorldFleetEnvironment(config.environment);startupPhaseTimings.environmentMs=round(clockNow()-phaseStarted);
   startupStage='fallback-building-fleet';phaseStarted=clockNow();fallback=fleetModule.createOpenWorldTestFleet(config.plan,config.options);startupPhaseTimings.fleetMs=round(clockNow()-phaseStarted);
   fallbackReady=true;startupStage='fallback-ready';fallbackElapsedSeconds=0;lastFallbackSnapshotSeconds=0;refreshFallbackSnapshot();flushFallback();
  }).catch(error=>{startupError=String(error?.message||error).slice(0,240);startupStage='fallback-failed';fallbackReason=(fallbackReason+'; fallback failed: '+startupError).slice(0,240);});
  return fallbackPromise;
 };
 const sendNext=()=>{
  if(!worker||!ready||busy||pendingSeconds<=.001)return;
  const dt=Math.min(.05,pendingSeconds);pendingSeconds-=dt;busy=true;
  try{worker.postMessage({type:'step',dt,frameTimeMs:lastFrameTimeMs});}
  catch(error){busy=false;worker.terminate();worker=null;startFallback(error?.message||error);}
 };
 try{
  if(typeof Worker==='function'){
   startupStage='worker-created';worker=new Worker(new URL('./openWorldTestFleetWorker.js?v=qa-startup-progress-telemetry-1',import.meta.url),{type:'module',name:'macro-drift-autonomous-qa'});startupStage='worker-initializing';
   worker.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type==='startup'){startupStage=data.stage||startupStage;workerStageElapsedMs=Number.isFinite(data.elapsedMs)?data.elapsedMs:workerStageElapsedMs;}
    else if(data.type==='ready'){ready=true;startupStage='worker-ready';snapshot(data);sendNext();}
    else if(data.type==='step-complete'){snapshot(data);busy=false;sendNext();}
    else if(data.type==='snapshot'){snapshot(data);}
    else if(data.type==='error'){busy=false;startupError=String(data.message||'Worker initialization failed').slice(0,240);startupStage='worker-failed';worker?.terminate();worker=null;ready=false;startFallback(data.message);}
   });
   worker.addEventListener('error',event=>{busy=false;startupError=String(event.message||'Worker execution failed').slice(0,240);startupStage='worker-error';worker?.terminate();worker=null;ready=false;startFallback(event.message||'Worker execution failed');});
   worker.postMessage({type:'init',config});
  }else startFallback('Web Workers are not supported');
 }catch(error){worker=null;startFallback(error?.message||'Worker creation failed');}
 return {
  step(dt,{frameTimeMs=Number.isFinite(dt)?dt*1000:0}={}){
   const delta=clamp(Number.isFinite(dt)?dt:0,0,.05);if(delta<=0)return vehicles;
   lastFrameTimeMs=Math.max(0,Number.isFinite(frameTimeMs)?frameTimeMs:delta*1000);
   const accepted=Math.min(delta,pendingLimit-pendingSeconds);
   pendingSeconds+=accepted;droppedSeconds+=delta-accepted;
   if(fallback)flushFallback();else sendNext();
   return vehicles;
  },
  getVehicles(){return vehicles;},
  getReport(){if(fallbackReady&&fallback)report=fallback.getReport();return decorate(report);},
  requestReport(){if(worker)worker.postMessage({type:'report'});else if(fallbackReady&&fallback)refreshFallbackSnapshot();return this.getReport();},
  dispose(){worker?.terminate();worker=null;ready=false;startupStage='disposed';},
 };
}
