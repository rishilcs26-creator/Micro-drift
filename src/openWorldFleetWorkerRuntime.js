import {createOpenWorldTestFleet} from './openWorldTestFleet.js?v=qa-fleet-phase-cost-telemetry-1';
import {createOpenWorldFleetEnvironment} from './openWorldFleetEnvironment.js?v=qa-fleet-phase-cost-telemetry-1';

export function createOpenWorldFleetWorkerRuntime(postMessage){
 if(typeof postMessage!=='function')throw new TypeError('Worker message sink is required');
 let fleet=null,bounds=null,environment=null,lastSnapshotSeconds=0,elapsedSeconds=0;
 const snapshotStats={lastMs:0,totalMs:0,maxMs:0,count:0};
 const clockNow=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
 const snapshot=()=>{const started=clockNow(),report=fleet.getReport(),vehicles=fleet.getVehicles(),ms=Math.max(0,clockNow()-started);snapshotStats.lastMs=ms;snapshotStats.totalMs+=ms;snapshotStats.maxMs=Math.max(snapshotStats.maxMs,ms);snapshotStats.count++;report.performance.snapshotMs=Number(ms.toFixed(3));report.performance.meanSnapshotMs=Number((snapshotStats.totalMs/snapshotStats.count).toFixed(3));report.performance.maxSnapshotMs=Number(snapshotStats.maxMs.toFixed(3));report.performance.snapshotCount=snapshotStats.count;return {report,vehicles};};
 const sendSnapshot=type=>postMessage({type,...snapshot()});
 const handleMessage=message=>{
  if(!message||typeof message!=='object')return;
  try{
   if(message.type==='init'){
    environment=createOpenWorldFleetEnvironment(message.config.environment);
    bounds={...(message.config.bounds||{}),colliders:message.config.staticColliders||{segments:[],circles:[]}};
    const workerBudget=Number.isFinite(message.config.workerFrameBudgetMs)?Math.max(2.5,Math.min(12,message.config.workerFrameBudgetMs)):null;
    const fleetOptions=workerBudget===null?message.config.options:{...message.config.options,frameBudgetMs:workerBudget};
    fleet=createOpenWorldTestFleet(message.config.plan,fleetOptions);
    lastSnapshotSeconds=0;elapsedSeconds=0;sendSnapshot('ready');return;
   }
   if(message.type==='step'){
    if(!fleet)return;
    const frame=Math.min(.05,Math.max(0,Number.isFinite(message.dt)?message.dt:0));
    fleet.step(frame,{bounds,surfaceAt:environment.surfaceAt,terrainHeightAt:environment.terrainHeightAt,frameTimeMs:message.frameTimeMs,returnVehicles:false});
    elapsedSeconds+=frame;
    let report=null,vehicles=null;
    if(elapsedSeconds-lastSnapshotSeconds>=1){const state=snapshot();report=state.report;vehicles=state.vehicles;lastSnapshotSeconds=elapsedSeconds;}
    postMessage({type:'step-complete',report,vehicles,mainSentAt:Number.isFinite(message.mainSentAt)?message.mainSentAt:null});return;
   }
   if(message.type==='report'&&fleet){sendSnapshot('snapshot');return;}
  }catch(error){postMessage({type:'error',message:String(error?.message||error).slice(0,240)});}
 };
 return Object.freeze({handleMessage});
}
