// Time-sliced, isolated QA fleet scheduler. It never receives or mutates the live player engine.
// Agent creation and simulation are injected so production QA can choose its own physics harness.
const clampInt=(value,min,max,fallback)=>Number.isFinite(value)?Math.max(min,Math.min(max,Math.floor(value))):fallback;
export function createWorldDriveQaFleet({
 mapIds=[],
 agentsPerMap=200,
 maxStepsPerTick=8,
 createAgent=({mapId,agentIndex})=>({mapId,agentIndex}),
 stepAgent,
 cellSize=100,
}={}){
 if(!Array.isArray(mapIds)||mapIds.length===0||mapIds.some(id=>typeof id!=='string'||!id))throw new TypeError('QA fleet requires non-empty map IDs');
 if(typeof stepAgent!=='function')throw new TypeError('QA fleet requires an isolated stepAgent callback');
 if(typeof createAgent!=='function')throw new TypeError('QA fleet createAgent must be a function');
 if(!Number.isFinite(cellSize)||cellSize<=0)throw new RangeError('QA fleet cellSize must be positive and finite');
 const perMap=clampInt(agentsPerMap,1,1000,200),budget=clampInt(maxStepsPerTick,1,10000,8);
 const agents=[];
 for(const mapId of mapIds)for(let agentIndex=0;agentIndex<perMap;agentIndex++){
  agents.push({mapId,agentIndex,state:createAgent({mapId,agentIndex,globalIndex:agents.length}),steps:0,errors:0,nonFinite:0,collisions:0,offRoadSteps:0,coverage:new Set(),last:null});
 }
 let cursor=0,tick=0,totalSteps=0,totalErrors=0;
 function step(maxSteps=budget){
  const limit=clampInt(maxSteps,1,budget,budget),count=Math.min(limit,agents.length),processed=[];
  for(let n=0;n<count;n++){
   const agent=agents[cursor];cursor=(cursor+1)%agents.length;
   try{
    const sample=stepAgent(agent.state,{mapId:agent.mapId,agentIndex:agent.agentIndex,globalIndex:cursor===0?agents.length-1:cursor-1,tick,step:agent.steps});
    agent.steps++;totalSteps++;
    if(sample&&typeof sample==='object'){
     agent.last=sample;
     if(sample.finite===false||['x','z','yaw','speed'].some(key=>sample[key]!==undefined&&!Number.isFinite(sample[key])))agent.nonFinite++;
     if(Number.isFinite(sample.collisions))agent.collisions+=Math.max(0,sample.collisions);
     if(sample.offRoad===true)agent.offRoadSteps++;
     if(Number.isFinite(sample.x)&&Number.isFinite(sample.z))agent.coverage.add(Math.floor(sample.x/cellSize)+':'+Math.floor(sample.z/cellSize));
    }
    processed.push({mapId:agent.mapId,agentIndex:agent.agentIndex,ok:true});
   }catch(error){
    agent.steps++;agent.errors++;totalSteps++;totalErrors++;
    agent.last={error:String(error?.message||error)};
    processed.push({mapId:agent.mapId,agentIndex:agent.agentIndex,ok:false});
   }
  }
  tick++;
  return Object.freeze({tick,processed:processed.length,limit,processedAgents:Object.freeze(processed),nextAgent:cursor});
 }
 function snapshot(){
  const maps=mapIds.map(mapId=>{
   const group=agents.filter(agent=>agent.mapId===mapId);
   return Object.freeze({mapId,agents:group.length,steps:group.reduce((sum,a)=>sum+a.steps,0),errors:group.reduce((sum,a)=>sum+a.errors,0),nonFinite:group.reduce((sum,a)=>sum+a.nonFinite,0),collisions:group.reduce((sum,a)=>sum+a.collisions,0),offRoadSteps:group.reduce((sum,a)=>sum+a.offRoadSteps,0),coveredCells:new Set(group.flatMap(a=>[...a.coverage])).size,agentsStepped:group.filter(a=>a.steps>0).length});
  });
  return Object.freeze({agentCount:agents.length,agentsPerMap:perMap,mapCount:mapIds.length,tick,totalSteps,totalErrors,nextAgent:cursor,maps:Object.freeze(maps)});
 }
 return Object.freeze({step,snapshot});
}
