const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const round=value=>Number.isFinite(value)?Number(value.toFixed(3)):0;

export function createOpenWorldTestFleetWorker(config){
 if(!config||!Array.isArray(config.plan))throw new TypeError('Worker fleet configuration requires a route plan');
 let worker=null,ready=false,busy=false,pendingSeconds=0,droppedSeconds=0,lastFrameTimeMs=0,executionMode='starting',startupTimer=null,fallbackTimer=null,disposed=false;
 let report=null,vehicles=[],fallback=null,fallbackEnvironment=null,fallbackReady=false,fallbackPromise=null,fallbackReason=null,fallbackElapsedSeconds=0,lastFallbackSnapshotSeconds=0;
 const workerRoundTrip={lastMs:0,totalMs:0,maxMs:0,count:0};
 const snapshotStats={lastMs:0,totalMs:0,maxMs:0,count:0};
 const clockNow=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
 const pendingLimit=.75,startupTimeoutMs=clamp(Number.isFinite(config.startupTimeoutMs)?config.startupTimeoutMs:5000,50,30000),fallbackTimeoutMs=clamp(Number.isFinite(config.fallbackTimeoutMs)?config.fallbackTimeoutMs:10000,100,30000);
 const clearStartupTimer=()=>{if(startupTimer!==null){clearTimeout(startupTimer);startupTimer=null;}};
 const clearFallbackTimer=()=>{if(fallbackTimer!==null){clearTimeout(fallbackTimer);fallbackTimer=null;}};
 const decorate=source=>({...source||{mapId:config.options?.mapId||'unknown',agentCount:config.options?.maxAgents??config.plan.length,elapsedSeconds:0,totalSamples:0},execution:{mode:executionMode,pendingSeconds:round(pendingSeconds),droppedSeconds:round(droppedSeconds),fallbackReason,workerRoundTripMs:{lastMs:round(workerRoundTrip.lastMs),meanMs:round(workerRoundTrip.count?workerRoundTrip.totalMs/workerRoundTrip.count:0),maxMs:round(workerRoundTrip.maxMs),samples:workerRoundTrip.count}}});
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
  clearStartupTimer();if(fallbackPromise)return fallbackPromise;
  executionMode='fallback-starting';fallbackReason=String(reason||'Worker unavailable').slice(0,180);
  fallbackTimer=setTimeout(()=>{if(!fallbackReady&&!disposed){executionMode='failed';fallbackReason=(fallbackReason+'; fallback initialization timed out').slice(0,240);}},fallbackTimeoutMs);
  fallbackPromise=Promise.all([import('./openWorldTestFleet.js?v=qa-fleet-phase-cost-telemetry-1'),import('./openWorldFleetEnvironment.js?v=qa-fleet-phase-cost-telemetry-1')]).then(([fleetModule,environmentModule])=>{
   if(disposed)return;
   fallbackEnvironment=environmentModule.createOpenWorldFleetEnvironment(config.environment);
   fallback=fleetModule.createOpenWorldTestFleet(config.plan,config.options);
   clearFallbackTimer();fallbackReady=true;executionMode='main-thread-fallback';fallbackElapsedSeconds=0;lastFallbackSnapshotSeconds=0;refreshFallbackSnapshot();flushFallback();
  }).catch(error=>{clearFallbackTimer();executionMode='failed';fallbackReason=(fallbackReason+'; fallback failed: '+String(error?.message||error)).slice(0,240);});
  return fallbackPromise;
 };
 const sendNext=()=>{
  if(!worker||!ready||busy||pendingSeconds<=.001)return;
  const dt=Math.min(.05,pendingSeconds);pendingSeconds-=dt;busy=true;
  const mainSentAt=clockNow();
  try{worker.postMessage({type:'step',dt,frameTimeMs:lastFrameTimeMs,mainSentAt});}
  catch(error){busy=false;worker.terminate();worker=null;startFallback(error?.message||error);}
 };
 try{
  if(typeof Worker==='function'){
   worker=new Worker(new URL('./openWorldTestFleetWorker.js?v=qa-fleet-phase-cost-telemetry-1',import.meta.url),{type:'module',name:'macro-drift-autonomous-qa'});
   worker.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type==='ready'){clearStartupTimer();executionMode='worker';ready=true;snapshot(data);sendNext();}
    else if(data.type==='step-complete'){snapshot(data);if(Number.isFinite(data.mainSentAt)){const ms=Math.max(0,clockNow()-data.mainSentAt);workerRoundTrip.lastMs=ms;workerRoundTrip.totalMs+=ms;workerRoundTrip.maxMs=Math.max(workerRoundTrip.maxMs,ms);workerRoundTrip.count++;}busy=false;sendNext();}
    else if(data.type==='snapshot'){snapshot(data);}
    else if(data.type==='error'){busy=false;worker?.terminate();worker=null;ready=false;startFallback(data.message);}
   });
   worker.addEventListener('error',event=>{busy=false;worker?.terminate();worker=null;ready=false;startFallback(event.message||'Worker execution failed');});
   startupTimer=setTimeout(()=>{if(!ready&&worker){const stalled=worker;worker=null;stalled.terminate();startFallback('Worker startup timed out after '+startupTimeoutMs+' ms');}},startupTimeoutMs);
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
  dispose(){disposed=true;clearStartupTimer();clearFallbackTimer();worker?.terminate();worker=null;ready=false;executionMode='disposed';},
 };
}
