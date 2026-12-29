const KEY='macro-drift.garage-save.v1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cleanCondition=v=>{const n=typeof v==='number'?v:(typeof v==='string'&&v.trim()!==''?Number(v):NaN);return clamp(Number.isFinite(n)?n:1,0,1);};
const cleanTemperature=v=>{const n=typeof v==='number'?v:(typeof v==='string'&&v.trim()!==''?Number(v):NaN);return clamp(Number.isFinite(n)?n:22,15,180);};
const storageFor=s=>s??globalThis.localStorage;
export function loadGarageSave(storage,ids,defaults){
 const result=Object.fromEntries(ids.map(id=>[id,{build:{...(defaults[id]||{})},tireCondition:[1,1,1,1],tireTemperature:[22,22,22,22]}]));
 try{const raw=JSON.parse(storageFor(storage)?.getItem(KEY)||'null');if(!raw||raw.version!==1||!raw.vehicles||typeof raw.vehicles!=='object')return result;
  for(const id of ids){const saved=raw.vehicles[id];if(!saved||typeof saved!=='object')continue;const build=saved.build&&typeof saved.build==='object'&&!Array.isArray(saved.build)?saved.build:result[id].build;const wheels=Array.isArray(saved.tireCondition)?saved.tireCondition:[1,1,1,1];const temperatures=Array.isArray(saved.tireTemperature)?saved.tireTemperature:[22,22,22,22];const mergedBuild={...result[id].build,...build};
   // One-time compatibility migration: the previous stock Kei setup included an external half-cage that protruded through the supplied truck cab. Only migrate an otherwise untouched legacy default; preserve customised builds.
   if(id==='kei'&&build.rollCage==='half'&&Object.entries(defaults[id]||{}).every(([key,value])=>key==='rollCage'||build[key]===value))mergedBuild.rollCage='off';
   result[id]={build:mergedBuild,tireCondition:Array.from({length:4},(_,i)=>cleanCondition(wheels[i])),tireTemperature:Array.from({length:4},(_,i)=>cleanTemperature(temperatures[i]))};}
 }catch{}return result;
}
export function saveGarageSave(vehicles,storage,ids,defaults){
 const safe={};for(const id of ids){const v=vehicles?.[id]||{};const build=v.build&&typeof v.build==='object'&&!Array.isArray(v.build)?v.build:defaults[id]||{};const wheels=Array.isArray(v.tireCondition)?v.tireCondition:[1,1,1,1];const temperatures=Array.isArray(v.tireTemperature)?v.tireTemperature:[22,22,22,22];safe[id]={build:{...build},tireCondition:Array.from({length:4},(_,i)=>cleanCondition(wheels[i])),tireTemperature:Array.from({length:4},(_,i)=>cleanTemperature(temperatures[i]))};}
 try{storageFor(storage)?.setItem(KEY,JSON.stringify({version:1,vehicles:safe}));return true;}catch{return false;}
}