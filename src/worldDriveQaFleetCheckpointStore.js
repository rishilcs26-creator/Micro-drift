// Explicit storage adapter for versioned QA fleet checkpoints.
// Storage is injected by the host; this module never starts background work or chooses persistence implicitly.
function nonnegativeInteger(value){return Number.isInteger(value)&&value>=0;}
function isFleetCheckpoint(value){
 if(!value||typeof value!=='object'||value.schemaVersion!==1||!Array.isArray(value.mapIds)||value.mapIds.length===0||value.mapIds.some(id=>typeof id!=='string'||!id)||new Set(value.mapIds).size!==value.mapIds.length||!Number.isInteger(value.agentsPerMap)||value.agentsPerMap<1)return false;
 const expectedAgentCount=value.mapIds.length*value.agentsPerMap;
 if(!Array.isArray(value.agents)||value.agents.length!==expectedAgentCount||!Number.isInteger(value.cursor)||value.cursor<0||value.cursor>=expectedAgentCount||![value.tick,value.totalSteps,value.totalErrors].every(nonnegativeInteger)||value.cursor!==value.totalSteps%expectedAgentCount)return false;
 const validAgents=value.agents.every((agent,index)=>{
  const expectedMapId=value.mapIds[Math.floor(index/value.agentsPerMap)],expectedAgentIndex=index%value.agentsPerMap;
  return !!agent&&typeof agent==='object'&&agent.mapId===expectedMapId&&agent.agentIndex===expectedAgentIndex&&nonnegativeInteger(agent.steps)&&nonnegativeInteger(agent.errors)&&agent.errors<=agent.steps&&nonnegativeInteger(agent.nonFinite)&&agent.nonFinite<=agent.steps&&Number.isFinite(agent.collisions)&&agent.collisions>=0&&nonnegativeInteger(agent.offRoadSteps)&&agent.offRoadSteps<=agent.steps&&Array.isArray(agent.coverage)&&agent.coverage.every(cell=>typeof cell==='string')&&new Set(agent.coverage).size===agent.coverage.length;
 });
 if(!validAgents)return false;
 const totalAgentSteps=value.agents.reduce((sum,agent)=>sum+agent.steps,0),totalAgentErrors=value.agents.reduce((sum,agent)=>sum+agent.errors,0);
 return totalAgentSteps===value.totalSteps&&totalAgentErrors===value.totalErrors;
}
export function createWorldDriveQaFleetCheckpointStore({storage,key='macro-drift.qa-fleet-checkpoint.v1',maxSerializedLength=4*1024*1024}={}){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||typeof storage.removeItem!=='function')throw new TypeError('QA fleet checkpoint store requires getItem, setItem and removeItem storage methods');
 if(typeof key!=='string'||!key.trim())throw new TypeError('QA fleet checkpoint storage key must be a non-empty string');
 if(!Number.isInteger(maxSerializedLength)||maxSerializedLength<1)throw new RangeError('QA fleet checkpoint maximum serialized length must be a positive integer');
 function save(checkpoint){
  if(!isFleetCheckpoint(checkpoint))throw new TypeError('QA fleet checkpoint store only accepts a valid schema version 1 fleet checkpoint');
  const serialized=JSON.stringify(checkpoint);
  if(typeof serialized!=='string')throw new TypeError('QA fleet checkpoint could not be serialized');
  if(serialized.length>maxSerializedLength)throw new RangeError('QA fleet checkpoint exceeds the configured serialized storage budget');
  storage.setItem(key,serialized);
  return Object.freeze({saved:true,key,serializedLength:serialized.length});
 }
 function load(){
  const serialized=storage.getItem(key);
  if(serialized===null||serialized===undefined||serialized==='')return null;
  if(typeof serialized!=='string')throw new TypeError('Stored QA fleet checkpoint must be a string');
  if(serialized.length>maxSerializedLength)throw new RangeError('Stored QA fleet checkpoint exceeds the configured serialized storage budget');
  let checkpoint;
  try{checkpoint=JSON.parse(serialized);}catch{throw new SyntaxError('Stored QA fleet checkpoint is not valid JSON');}
  if(!isFleetCheckpoint(checkpoint))throw new TypeError('Stored QA fleet checkpoint has an unsupported or invalid schema');
  return checkpoint;
 }
 function clear(){
  storage.removeItem(key);
  return Object.freeze({cleared:true,key});
 }
 function has(){const serialized=storage.getItem(key);return serialized!==null&&serialized!==undefined;}
 return Object.freeze({save,load,clear,has,key,maxSerializedLength});
}
