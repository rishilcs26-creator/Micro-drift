// Explicit storage adapter for versioned QA fleet checkpoints.
// Storage is injected by the host; this module never starts background work or chooses persistence implicitly.
function nonnegativeInteger(value){return Number.isSafeInteger(value)&&value>=0;}
function isFleetCheckpoint(value){
 if(!value||typeof value!=='object'||value.schemaVersion!==1||!Array.isArray(value.mapIds)||value.mapIds.length===0||value.mapIds.some(id=>typeof id!=='string'||!id)||new Set(value.mapIds).size!==value.mapIds.length||!Number.isSafeInteger(value.agentsPerMap)||value.agentsPerMap<1)return false;
 const expectedAgentCount=value.mapIds.length*value.agentsPerMap;
 if(!Array.isArray(value.agents)||value.agents.length!==expectedAgentCount||!Number.isSafeInteger(value.cursor)||value.cursor<0||value.cursor>=expectedAgentCount||![value.tick,value.totalSteps,value.totalErrors].every(nonnegativeInteger)||value.cursor!==value.totalSteps%expectedAgentCount)return false;
 const validAgents=value.agents.every((agent,index)=>{
  const expectedMapId=value.mapIds[Math.floor(index/value.agentsPerMap)],expectedAgentIndex=index%value.agentsPerMap;
  return !!agent&&typeof agent==='object'&&agent.mapId===expectedMapId&&agent.agentIndex===expectedAgentIndex&&nonnegativeInteger(agent.steps)&&nonnegativeInteger(agent.errors)&&agent.errors<=agent.steps&&nonnegativeInteger(agent.nonFinite)&&agent.nonFinite<=agent.steps&&nonnegativeInteger(agent.collisions)&&nonnegativeInteger(agent.offRoadSteps)&&agent.offRoadSteps<=agent.steps&&Array.isArray(agent.coverage)&&agent.coverage.every(cell=>typeof cell==='string')&&new Set(agent.coverage).size===agent.coverage.length;
 });
 if(!validAgents)return false;
 const totalAgentSteps=value.agents.reduce((sum,agent)=>sum+agent.steps,0),totalAgentErrors=value.agents.reduce((sum,agent)=>sum+agent.errors,0);
 return Number.isSafeInteger(totalAgentSteps)&&Number.isSafeInteger(totalAgentErrors)&&totalAgentSteps===value.totalSteps&&totalAgentErrors===value.totalErrors;
}
export function createWorldDriveQaFleetCheckpointStore({storage,key='macro-drift.qa-fleet-checkpoint.v1',maxSerializedLength=4*1024*1024}={}){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||typeof storage.removeItem!=='function')throw new TypeError('QA fleet checkpoint store requires getItem, setItem and removeItem storage methods');
 if(typeof key!=='string'||!key.trim())throw new TypeError('QA fleet checkpoint storage key must be a non-empty string');
 if(!Number.isInteger(maxSerializedLength)||maxSerializedLength<1)throw new RangeError('QA fleet checkpoint maximum serialized length must be a positive integer');
 const backupKey=key+'.previous';
 function parseStored(serialized,label){
  if(typeof serialized!=='string')throw new TypeError(label+' QA fleet checkpoint must be a string');
  if(serialized.length>maxSerializedLength)throw new RangeError(label+' QA fleet checkpoint exceeds the configured serialized storage budget');
  let checkpoint;
  try{checkpoint=JSON.parse(serialized);}catch{throw new SyntaxError(label+' QA fleet checkpoint is not valid JSON');}
  if(!isFleetCheckpoint(checkpoint))throw new TypeError(label+' QA fleet checkpoint has an unsupported or invalid schema');
  return checkpoint;
 }
 function readValidBackup(){
  const serialized=storage.getItem(backupKey);
  if(serialized===null||serialized===undefined||serialized==='')return null;
  try{return parseStored(serialized,'Backup stored');}catch{return null;}
 }
 function save(checkpoint){
  if(!isFleetCheckpoint(checkpoint))throw new TypeError('QA fleet checkpoint store only accepts a valid schema version 1 fleet checkpoint');
  const serialized=JSON.stringify(checkpoint);
  if(typeof serialized!=='string')throw new TypeError('QA fleet checkpoint could not be serialized');
  if(serialized.length>maxSerializedLength)throw new RangeError('QA fleet checkpoint exceeds the configured serialized storage budget');
  const previous=storage.getItem(key);
  if(typeof previous==='string'&&previous.length<=maxSerializedLength){
   try{parseStored(previous,'Previous stored');storage.setItem(backupKey,previous);}catch(error){
    if(error instanceof TypeError&&error.message.startsWith('Previous stored')){/* Keep the last known-good backup. */}
    else if(error instanceof SyntaxError||error instanceof RangeError){/* Corrupt/oversized primary must not replace a valid backup. */}
    else throw error;
   }
  }
  storage.setItem(key,serialized);
  return Object.freeze({saved:true,key,backupKey,serializedLength:serialized.length});
 }
 function loadResult(){
  const primary=storage.getItem(key);
  if(primary!==null&&primary!==undefined&&primary!==''){
   try{return Object.freeze({checkpoint:parseStored(primary,'Stored'),source:'primary',recovered:false});}
   catch(primaryError){
    const backup=readValidBackup();
    if(backup)return Object.freeze({checkpoint:backup,source:'backup',recovered:true,primaryError:primaryError.message});
    throw primaryError;
   }
  }
  const backup=readValidBackup();
  return backup?Object.freeze({checkpoint:backup,source:'backup',recovered:true,primaryError:null}):null;
 }
 function load(){return loadResult()?.checkpoint??null;}
 function clear(){
  storage.removeItem(key);
  storage.removeItem(backupKey);
  return Object.freeze({cleared:true,key,backupKey});
 }
 function has(){const primary=storage.getItem(key),backup=storage.getItem(backupKey);return (primary!==null&&primary!==undefined)||(backup!==null&&backup!==undefined);}
 return Object.freeze({save,load,loadResult,clear,has,key,backupKey,maxSerializedLength});
}
