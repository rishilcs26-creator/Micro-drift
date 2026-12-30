import {createOpenWorldTestFleet} from './openWorldTestFleet.js';
import {createOpenWorldFleetEnvironment} from './openWorldFleetEnvironment.js';

export function createOpenWorldFleetWorkerRuntime(postMessage){
 if(typeof postMessage!=='function')throw new TypeError('Worker message sink is required');
 let fleet=null,bounds=null,environment=null,lastSnapshotSeconds=0,elapsedSeconds=0;
 const snapshot=()=>({report:fleet.getReport(),vehicles:fleet.getVehicles()});
 const sendSnapshot=type=>postMessage({type,...snapshot()});
 const handleMessage=message=>{
  if(!message||typeof message!=='object')return;
  try{
   if(message.type==='init'){
    environment=createOpenWorldFleetEnvironment(message.config.environment);
    bounds={...(message.config.bounds||{}),colliders:message.config.staticColliders||{segments:[],circles:[]}};
    fleet=createOpenWorldTestFleet(message.config.plan,message.config.options);
    lastSnapshotSeconds=0;elapsedSeconds=0;sendSnapshot('ready');return;
   }
   if(message.type==='step'){
    if(!fleet)return;
    const frame=Math.min(.05,Math.max(0,Number.isFinite(message.dt)?message.dt:0));
    fleet.step(frame,{bounds,surfaceAt:environment.surfaceAt,terrainHeightAt:environment.terrainHeightAt,frameTimeMs:message.frameTimeMs,returnVehicles:false});
    elapsedSeconds+=frame;
    let report=null,vehicles=null;
    if(elapsedSeconds-lastSnapshotSeconds>=1){const state=snapshot();report=state.report;vehicles=state.vehicles;lastSnapshotSeconds=elapsedSeconds;}
    postMessage({type:'step-complete',report,vehicles});return;
   }
   if(message.type==='report'&&fleet){sendSnapshot('snapshot');return;}
  }catch(error){postMessage({type:'error',message:String(error?.message||error).slice(0,240)});}
 };
 return Object.freeze({handleMessage});
}
