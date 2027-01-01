// Couples the deterministic MSP chunk lifecycle to the existing terrain LOD mesh owner.
import {createMspChunkLifecycle} from './mspChunkLifecycle.js?v=build-596-msp-chunk-lifecycle-1';
import {mspChunkKey,worldToMspChunk} from './mspWorldFoundation.js?v=build-598-msp-world-foundations-1';
const finite=Number.isFinite;
const keyFor=(mapId,chunk,extent,chunkSize)=>{const coordinates=worldToMspChunk(-extent+chunk.cx*chunkSize,-extent+chunk.cz*chunkSize,chunkSize);return mspChunkKey(mapId,coordinates.x,coordinates.z)+':terrain:lod:'+chunk.lod;};
function validChunk(chunk){
 return chunk&&Number.isSafeInteger(chunk.id)&&Number.isSafeInteger(chunk.cx)&&Number.isSafeInteger(chunk.cz)&&Number.isSafeInteger(chunk.lod)&&chunk.lod>=0;
}
export function createMspTerrainLodLifecycle({mapId,initialChunks=[],applyChunk,onApplyFailure=null,extent=5000,chunkSize=1000,maxResidentChunks=initialChunks.length+2,loadBudget=2,unloadBudget=2}={}){
 if(typeof mapId!=='string'||!mapId||!Array.isArray(initialChunks)||!initialChunks.length||typeof applyChunk!=='function'||(onApplyFailure!==null&&typeof onApplyFailure!=='function'))throw new TypeError('MSP terrain lifecycle requires a map ID, initial chunks and apply callback');
 if(!finite(extent)||extent<=0||!finite(chunkSize)||chunkSize<=0||Math.abs(extent*2/chunkSize-Math.round(extent*2/chunkSize))>1e-8)throw new RangeError('MSP terrain world chunk dimensions are invalid');
 if(!Number.isSafeInteger(maxResidentChunks)||maxResidentChunks<initialChunks.length+1||!Number.isSafeInteger(loadBudget)||loadBudget<1||!Number.isSafeInteger(unloadBudget)||unloadBudget<1)throw new RangeError('MSP terrain lifecycle budgets or resident capacity are invalid');
 if(initialChunks.some(chunk=>!validChunk(chunk))||new Set(initialChunks.map(chunk=>chunk.id)).size!==initialChunks.length||new Set(initialChunks.map(chunk=>keyFor(mapId,chunk,extent,chunkSize))).size!==initialChunks.length)throw new TypeError('MSP terrain chunks must have unique integer identities and world keys');
 const lifecycle=createMspChunkLifecycle({maxResidentChunks,loadBudget,unloadBudget}),activeKeys=new Map(),chunkByKey=new Map();
 let initialPriority=initialChunks.length;
 for(const chunk of initialChunks){const key=keyFor(mapId,chunk,extent,chunkSize);chunkByKey.set(key,chunk);lifecycle.requestLoad({key,priority:initialPriority--,distance:0,metadata:{chunkId:chunk.id,lod:chunk.lod}});}
 const initialBatch=lifecycle.tick({loadBudget:initialChunks.length,unloadBudget:0});
 if(initialBatch.loads.length!==initialChunks.length)throw new Error('MSP terrain lifecycle could not admit every initial terrain chunk');
 for(const operation of initialBatch.loads){
  const chunk=chunkByKey.get(operation.key);
  try{applyChunk(chunk);if(!lifecycle.completeLoad(operation.key,operation.token,{chunkId:chunk.id,lod:chunk.lod}))throw new Error('MSP initial terrain chunk completion was stale');activeKeys.set(chunk.id,operation.key);}
  catch(error){lifecycle.requestUnload(operation.key);throw error;}
 }
 let appliedCount=initialChunks.length,deferredCount=0,failedCount=0;
 function applyChanged(chunks=[]){
  if(!Array.isArray(chunks))throw new TypeError('MSP terrain replacements must be an array');
  let applied=0,deferred=0;
  for(const chunk of chunks){
   if(!validChunk(chunk))throw new TypeError('MSP terrain replacement chunk is invalid');
   const previousKey=activeKeys.get(chunk.id),nextKey=keyFor(mapId,chunk,extent,chunkSize);
   if(!previousKey)throw new Error('MSP terrain replacement has no resident predecessor');
   if(previousKey===nextKey)continue;
   lifecycle.requestLoad({key:nextKey,priority:100,distance:0,metadata:{chunkId:chunk.id,lod:chunk.lod}});
   const load=lifecycle.tick({loadBudget:1,unloadBudget:0}).loads.find(operation=>operation.key===nextKey);
   if(!load){deferred++;deferredCount++;continue;}
   let releasePrevious=null;
   try{
    releasePrevious=applyChunk(chunk)??null;
    if(!lifecycle.completeLoad(nextKey,load.token,{chunkId:chunk.id,lod:chunk.lod}))throw new Error('MSP terrain replacement completion was stale');
   }catch(error){
    lifecycle.requestUnload(nextKey);
    if(typeof releasePrevious==='function')releasePrevious();
    failedCount++;
    if(onApplyFailure)onApplyFailure(chunk,error);
    throw error;
   }
   lifecycle.requestUnload(previousKey);
   const unload=lifecycle.tick({loadBudget:0,unloadBudget:1}).unloads.find(operation=>operation.key===previousKey);
   if(!unload||!lifecycle.completeUnload(previousKey,unload.token))throw new Error('MSP terrain predecessor could not be released');
   activeKeys.set(chunk.id,nextKey);if(typeof releasePrevious==='function')releasePrevious();applied++;appliedCount++;
  }
  return Object.freeze({applied,deferred,activeChunkCount:activeKeys.size,appliedCount,deferredCount,failedCount});
 }
 function snapshot(){
  const state=lifecycle.snapshot();
  return Object.freeze({mapId,activeChunkCount:activeKeys.size,appliedCount,deferredCount,failedCount,residentCount:state.residentCount,queuedCount:state.queuedCount,loadingCount:state.loadingCount,unloadingCount:state.unloadingCount,maxResidentChunks:state.maxResidentChunks,chunks:state.chunks});
 }
 return Object.freeze({applyChanged,snapshot,getChunkKey:id=>activeKeys.get(id)??null});
}
