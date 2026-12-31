// Explicit storage adapter for versioned QA fleet checkpoints.
// Storage is injected by the host; this module never starts background work or chooses persistence implicitly.
function isFleetCheckpoint(value){
 return !!value&&typeof value==='object'&&value.schemaVersion===1&&Array.isArray(value.mapIds)&&Number.isInteger(value.agentsPerMap)&&value.agentsPerMap>0&&Array.isArray(value.agents);
}
export function createWorldDriveQaFleetCheckpointStore({storage,key='macro-drift.qa-fleet-checkpoint.v1',maxSerializedLength=4*1024*1024}={}){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||typeof storage.removeItem!=='function')throw new TypeError('QA fleet checkpoint store requires getItem, setItem and removeItem storage methods');
 if(typeof key!=='string'||!key.trim())throw new TypeError('QA fleet checkpoint storage key must be a non-empty string');
 if(!Number.isInteger(maxSerializedLength)||maxSerializedLength<1)throw new RangeError('QA fleet checkpoint maximum serialized length must be a positive integer');
 function save(checkpoint){
  if(!isFleetCheckpoint(checkpoint))throw new TypeError('QA fleet checkpoint store only accepts schema version 1 fleet checkpoints');
  const serialized=JSON.stringify(checkpoint);
  if(typeof serialized!=='string')throw new TypeError('QA fleet checkpoint could not be serialized');
  if(serialized.length>maxSerializedLength)throw new RangeError('QA fleet checkpoint exceeds the configured serialized storage budget');
  storage.setItem(key,serialized);
  return Object.freeze({saved:true,key,serializedLength:serialized.length});
 }
 function load(){
  const serialized=storage.getItem(key);
  if(serialized===null||serialized===undefined||serialized==='')return null;
  let checkpoint;
  try{checkpoint=JSON.parse(serialized);}catch{throw new SyntaxError('Stored QA fleet checkpoint is not valid JSON');}
  if(!isFleetCheckpoint(checkpoint))throw new TypeError('Stored QA fleet checkpoint has an unsupported or invalid schema');
  return checkpoint;
 }
 function clear(){
  storage.removeItem(key);
  return Object.freeze({cleared:true,key});
 }
 function has(){return storage.getItem(key)!==null&&storage.getItem(key)!==undefined;}
 return Object.freeze({save,load,clear,has,key,maxSerializedLength});
}
