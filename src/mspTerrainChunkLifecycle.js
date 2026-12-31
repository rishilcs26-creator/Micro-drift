import {createMspChunkLifecycle} from './mspChunkLifecycle.js';
import {mspChunkKey} from './mspWorldFoundation.js?v=build-598-msp-world-foundations-1';

const integer=(v)=>Number.isSafeInteger(v);
export function createMspTerrainChunkLifecycle({mapId,extent=5000,chunkSize=1000,columns=Math.round(extent*2/chunkSize),maxResidentChunks=columns*columns+2}={}){
 if(typeof mapId!=='string'||!mapId||![extent,chunkSize].every(Number.isFinite)||extent<=0||chunkSize<=0||!integer(columns)||columns<1||Math.abs(extent*2/chunkSize-columns)>1e-8||!integer(maxResidentChunks)||maxResidentChunks<columns*columns+1)throw new RangeError('MSP terrain chunk lifecycle settings are invalid');
 const lifecycle=createMspChunkLifecycle({maxResidentChunks,loadBudget:2,unloadBudget:2}),activeKeys=new Map(),pinnedIds=new Set();
 const keyFor=chunk=>mspChunkKey(mapId,chunk.cx-Math.round(extent/chunkSize),chunk.cz-Math.round(extent/chunkSize))+':terrain:lod:'+chunk.lod;
 function validateChunk(chunk,apply){if(!chunk||!integer(chunk.id)||!integer(chunk.cx)||!integer(chunk.cz)||!integer(chunk.lod)||chunk.lod<0||chunk.lod>3||typeof apply!=='function')throw new TypeError('MSP terrain chunk and apply callback are required');}
 function startLoad(key,chunk){
  lifecycle.requestLoad({key,priority:100,distance:0,metadata:Object.freeze({mapId,cx:chunk.cx,cz:chunk.cz,lod:chunk.lod})});
  const operation=lifecycle.tick({loadBudget:1,unloadBudget:0}).loads.find(item=>item.key===key);
  if(!operation||!lifecycle.completeLoad(key,operation.token,Object.freeze({id:chunk.id,lod:chunk.lod})))throw new Error('MSP terrain chunk load transition failed: '+key);
 }
 function finishUnload(key){
  lifecycle.requestUnload(key);
  const operation=lifecycle.tick({loadBudget:0,unloadBudget:1}).unloads.find(item=>item.key===key);
  if(!operation||!lifecycle.completeUnload(key,operation.token))throw new Error('MSP terrain chunk unload transition failed: '+key);
 }
 function registerChunk(chunk,apply){
  validateChunk(chunk,apply);const key=keyFor(chunk),existing=activeKeys.get(chunk.id);
  if(existing===key)return false;
  if(existing)return replaceChunk(chunk,apply);
  startLoad(key,chunk);
  try{apply(chunk);}catch(error){finishUnload(key);throw error;}
  activeKeys.set(chunk.id,key);return true;
 }
 function replaceChunk(chunk,apply){
  validateChunk(chunk,apply);const oldKey=activeKeys.get(chunk.id);if(!oldKey)return registerChunk(chunk,apply);
  const nextKey=keyFor(chunk);if(oldKey===nextKey){apply(chunk);return false;}
  startLoad(nextKey,chunk);
  const wasPinned=pinnedIds.has(chunk.id);if(wasPinned)lifecycle.unpin(oldKey);
  let releasePrevious=null;
  try{releasePrevious=apply(chunk)??null;}catch(error){finishUnload(nextKey);if(wasPinned)lifecycle.pin(oldKey);throw error;}
  finishUnload(oldKey);activeKeys.set(chunk.id,nextKey);
  if(wasPinned)lifecycle.pin(nextKey);
  if(typeof releasePrevious==='function')releasePrevious();
  return true;
 }
 function updatePins(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError('MSP terrain pin coordinates must be finite');
  const cx=Math.max(0,Math.min(columns-1,Math.floor((x+extent)/chunkSize))),cz=Math.max(0,Math.min(columns-1,Math.floor((z+extent)/chunkSize))),next=new Set();
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const nx=cx+dx,nz=cz+dz;if(nx>=0&&nx<columns&&nz>=0&&nz<columns)next.add(nz*columns+nx);}
  for(const id of pinnedIds)if(!next.has(id)){const key=activeKeys.get(id);if(key)lifecycle.unpin(key);}
  for(const id of next)if(!pinnedIds.has(id)){const key=activeKeys.get(id);if(key)lifecycle.pin(key);}
  pinnedIds.clear();for(const id of next)if(activeKeys.has(id))pinnedIds.add(id);
  return Object.freeze({centerChunkId:cz*columns+cx,pinnedChunks:pinnedIds.size});
 }
 function snapshot(){return Object.freeze({mapId,columns,chunkSize,extent,activeChunks:activeKeys.size,pinnedChunks:pinnedIds.size,activeChunkKeys:Object.freeze([...activeKeys.entries()].sort((a,b)=>a[0]-b[0]).map(([id,key])=>Object.freeze({id,key}))),lifecycle:lifecycle.snapshot()});}
 return Object.freeze({registerChunk,replaceChunk,updatePins,snapshot});
}
