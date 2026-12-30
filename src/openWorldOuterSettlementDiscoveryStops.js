// One optional discovery stop for each outer settlement, placed on its own local street network.
import {createScenicStopPlan} from './openWorldScenicStops.js';
const finite=Number.isFinite;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createOpenWorldOuterSettlementDiscoveryStops({
 settlements=[],roads=[],reservedStops=[],seed=1,minSpacing=145,maxAttempts=32
}={}){
 if(!Array.isArray(settlements)||!Array.isArray(roads)||!Array.isArray(reservedStops))throw new TypeError('Outer settlement discovery collections must be arrays');
 if(!Number.isInteger(seed)||!finite(minSpacing)||minSpacing<100||!Number.isInteger(maxAttempts)||maxAttempts<1||maxAttempts>128)throw new RangeError('Outer settlement discovery settings are invalid');
 const stops=[];
 for(let i=0;i<settlements.length;i++){
  const settlement=settlements[i];
  if(!settlement||typeof settlement.id!=='string'||typeof settlement.name!=='string'||![settlement.x,settlement.z].every(finite))throw new TypeError('Outer settlement discovery identity and position are required');
  const localRoads=roads.filter(road=>road&&road.settlementId===settlement.id);
  if(!localRoads.length)throw new Error('Outer settlement has no local road network');
  let selected=null;
  for(let attempt=0;attempt<maxAttempts&&!selected;attempt++){
   let plan;
   try{
    plan=createScenicStopPlan({roads:localRoads,districts:[...settlements,...reservedStops,...stops],seed:seed+i*101+attempt*37,count:1});
   }catch{continue;}
   const candidate=plan.stops[0];
   if([...reservedStops,...stops].every(other=>distance(candidate,other)>=minSpacing))selected=candidate;
  }
  if(!selected)throw new Error('Unable to place a clear discovery stop for outer settlement '+settlement.id);
  stops.push(Object.freeze({...selected,settlementId:settlement.id,settlementName:settlement.name}));
 }
 return Object.freeze({stops:Object.freeze(stops),count:stops.length});
}
