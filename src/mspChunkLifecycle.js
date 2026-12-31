// Deterministic, budgeted lifecycle scheduler for MSP streamed world chunks.
// This module owns lifecycle state only; render, collision and asset payloads stay with their systems.
const finite=Number.isFinite;
const validKey=value=>typeof value==='string'&&value.length>0&&value.length<=256;
const positiveInteger=(value,name)=>{if(!Number.isSafeInteger(value)||value<1)throw new RangeError(name+' must be a positive safe integer');return value;};
const nonNegative=value=>Number.isSafeInteger(value)&&value>=0;
function immutable(record){return Object.freeze({...record});}
export function createMspChunkLifecycle({maxResidentChunks=64,loadBudget=2,unloadBudget=2}={}){
 positiveInteger(maxResidentChunks,'maxResidentChunks');if(!nonNegative(loadBudget)||!nonNegative(unloadBudget))throw new RangeError('MSP chunk budgets must be non-negative safe integers');
 const records=new Map();let sequence=0,tokenSequence=0;
 const get=key=>records.get(key);
 const activeCount=()=>[...records.values()].filter(r=>r.status==='loading'||r.status==='resident'||r.status==='unloading').length;
 function requestLoad({key,priority=0,distance=0,metadata=null}={}){
  if(!validKey(key)||!finite(priority)||!finite(distance)||distance<0)throw new TypeError('MSP chunk load request is invalid');
  let record=get(key);
  if(record){
   if(record.status==='unloading'){record.reloadAfterUnload=true;record.priority=priority;record.distance=distance;record.metadata=metadata;return immutable(record);}
   record.priority=priority;record.distance=distance;record.metadata=metadata;record.unloadRequested=false;
   if(record.status==='resident')record.lastRequested=++sequence;
   return immutable(record);
  }
  record={key,status:'queued',priority,distance,metadata,token:null,pinCount:0,unloadRequested:false,reloadAfterUnload:false,lastRequested:++sequence,lastUsed:0,payload:null};
  records.set(key,record);return immutable(record);
 }
 function requestUnload(key){
  if(!validKey(key))throw new TypeError('MSP chunk key is invalid');
  const record=get(key);if(!record)return false;
  if(record.status==='queued'){records.delete(key);return true;}
  if(record.status==='loading'){records.delete(key);return true;}
  if(record.status==='unloading'){record.reloadAfterUnload=false;return true;}
  record.unloadRequested=true;return true;
 }
 function pin(key){
  const record=get(key);if(!record||record.status!=='resident')return false;
  record.pinCount++;record.unloadRequested=false;record.lastUsed=++sequence;return true;
 }
 function unpin(key){
  const record=get(key);if(!record||record.status!=='resident'||record.pinCount===0)return false;
  record.pinCount--;record.lastUsed=++sequence;return true;
 }
 function tick({loadBudget:loads=loadBudget,unloadBudget:unloads=unloadBudget}={}){
  if(!nonNegative(loads)||!nonNegative(unloads))throw new RangeError('MSP tick budgets must be non-negative safe integers');
  const unloadOps=[...records.values()].filter(r=>r.status==='resident'&&r.unloadRequested&&r.pinCount===0).sort((a,b)=>a.lastUsed-b.lastUsed||a.key.localeCompare(b.key)).slice(0,unloads);
  for(const record of unloadOps){record.status='unloading';record.token=++tokenSequence;}
  const loadOps=[],available=Math.max(0,maxResidentChunks-activeCount());
  const queued=[...records.values()].filter(r=>r.status==='queued').sort((a,b)=>b.priority-a.priority||a.distance-b.distance||a.key.localeCompare(b.key));
  for(const record of queued.slice(0,Math.min(loads,available))){record.status='loading';record.token=++tokenSequence;loadOps.push(immutable({key:record.key,token:record.token,priority:record.priority,distance:record.distance,metadata:record.metadata}));}
  return Object.freeze({loads:Object.freeze(loadOps),unloads:Object.freeze(unloadOps.map(r=>immutable({key:r.key,token:r.token}))),queuedCount:[...records.values()].filter(r=>r.status==='queued').length,activeCount:activeCount()});
 }
 function completeLoad(key,token,payload=null){
  const record=get(key);if(!record||record.status!=='loading'||record.token!==token)return false;
  record.status='resident';record.payload=payload;record.lastUsed=++sequence;record.token=null;return true;
 }
 function completeUnload(key,token){
  const record=get(key);if(!record||record.status!=='unloading'||record.token!==token)return false;
  if(record.reloadAfterUnload){record.status='queued';record.token=null;record.reloadAfterUnload=false;record.unloadRequested=false;record.pinCount=0;record.payload=null;record.lastRequested=++sequence;return true;}
  records.delete(key);return true;
 }
 function snapshot(){
  const chunks=[...records.values()].sort((a,b)=>a.key.localeCompare(b.key)).map(r=>immutable({key:r.key,status:r.status,priority:r.priority,distance:r.distance,pinCount:r.pinCount,unloadRequested:r.unloadRequested,reloadAfterUnload:r.reloadAfterUnload,lastRequested:r.lastRequested,lastUsed:r.lastUsed,token:r.token}));
  return Object.freeze({maxResidentChunks,activeCount:activeCount(),queuedCount:chunks.filter(r=>r.status==='queued').length,loadingCount:chunks.filter(r=>r.status==='loading').length,residentCount:chunks.filter(r=>r.status==='resident').length,unloadingCount:chunks.filter(r=>r.status==='unloading').length,chunks:Object.freeze(chunks)});
 }
 return Object.freeze({requestLoad,requestUnload,pin,unpin,tick,completeLoad,completeUnload,snapshot});
}
