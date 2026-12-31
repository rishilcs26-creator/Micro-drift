/**
 * Generation-safe coordinator for staging and committing destination worlds.
 * The active world is untouched until prepare resolves and commit is invoked.
 */
export function createDestinationLoopTransitionCoordinator({prepare,commit,dispose,isCurrent=()=>true,onState=()=>{}}={}) {
 if(typeof prepare!=='function'||typeof commit!=='function'||typeof dispose!=='function'||typeof isCurrent!=='function')
  throw new TypeError('Destination transition coordinator requires prepare, commit, dispose and isCurrent callbacks');
 let generation=0,disposed=false,active=null;
 const publish=(status,detail={})=>{active=Object.freeze({status,...detail});onState(active);return active;};
 function cancel(reason='cancelled'){
  generation++;
  if(active?.status==='preparing')publish('cancelled',{reason});
  return generation;
 }
 async function request({fromMapId,toMapId,gate,context}={}) {
  if(disposed)return Object.freeze({status:'disposed'});
  if(typeof fromMapId!=='string'||typeof toMapId!=='string'||!fromMapId||!toMapId||fromMapId===toMapId)
   throw new TypeError('Destination transition requires distinct source and destination map ids');
  const requestGeneration=++generation;
  publish('preparing',{fromMapId,toMapId,generation:requestGeneration});
  let staged;
  try {
   staged=await prepare({fromMapId,toMapId,gate,context,generation:requestGeneration});
   if(!staged)throw new Error('Destination preparation returned no staged world');
   const current=!disposed&&requestGeneration===generation&&isCurrent({fromMapId,toMapId,generation:requestGeneration});
   if(!current){dispose(staged);return Object.freeze({status:'stale',generation:requestGeneration});}
   // commit must be a synchronous atomic swap; async commits could expose a half-swapped world.
   const committed=commit(staged,{fromMapId,toMapId,gate,context,generation:requestGeneration});
   if(committed&&typeof committed.then==='function')throw new TypeError('Destination world commit must be synchronous and atomic');
   staged=null;
   publish('committed',{fromMapId,toMapId,generation:requestGeneration});
   return Object.freeze({status:'committed',generation:requestGeneration,value:committed});
  } catch(error) {
   if(staged)dispose(staged);
   const current=!disposed&&requestGeneration===generation;
   if(current)publish('failed',{fromMapId,toMapId,generation:requestGeneration,error});
   return Object.freeze({status:current?'failed':'stale',generation:requestGeneration,error});
  }
 }
 function disposeCoordinator(){
  if(disposed)return;
  cancel('disposed');disposed=true;publish('disposed');
 }
 return Object.freeze({request,cancel,dispose:disposeCoordinator,getState:()=>active,getGeneration:()=>generation});
}