// Time-sliced, isolated QA fleet scheduler. It never receives or mutates the live player engine.
// Agent creation and simulation are injected so production QA can choose its own physics harness.
const clampInt=(value,min,max,fallback)=>Number.isFinite(value)?Math.max(min,Math.min(max,Math.floor(value))):fallback;
const finiteCount=value=>Number.isFinite(value)&&value>=0?Math.floor(value):0;
const MAX_ROAD_GRAPH_NODES_PER_AGENT=32;
const MAX_TERRAIN_SURVEY_CELLS_PER_AGENT=128;
const MAX_SPATIAL_CELLS_PER_AGENT=256;
const MAX_OFFROAD_SPATIAL_CELLS_PER_AGENT=256;
const MAX_TERRAIN_SURFACES_PER_AGENT=16;
const MAX_TERRAIN_LANDFORMS_PER_AGENT=16;
const MAX_TERRAIN_WHEEL_SURFACES_PER_AGENT=16;
const MAX_COLLISION_SOURCES_PER_AGENT=16;
const normalizeTerrainCategory=value=>typeof value==='string'?value.trim().toLowerCase().replace(/[^a-z0-9._-]+/g,'-').slice(0,48):'';
export function createWorldDriveQaFleet({
 mapIds=[],
 agentsPerMap=200,
 maxStepsPerTick=8,
 maxMillisecondsPerTick=Infinity,
 now=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now(),
 createAgent=({mapId,agentIndex})=>({mapId,agentIndex}),
 stepAgent,
 cellSize=100,
 checkpointData=null,
 serializeAgentState=()=>null,
 restoreAgentState=({mapId,agentIndex,checkpointState})=>checkpointState??createAgent({mapId,agentIndex}),
}={}){
 if(!Array.isArray(mapIds)||mapIds.length===0||mapIds.some(id=>typeof id!=='string'||!id)||new Set(mapIds).size!==mapIds.length)throw new TypeError('QA fleet requires unique, non-empty map IDs');
 if(typeof stepAgent!=='function')throw new TypeError('QA fleet requires an isolated stepAgent callback');
 if(!(maxMillisecondsPerTick===Infinity||(Number.isFinite(maxMillisecondsPerTick)&&maxMillisecondsPerTick>0)))throw new RangeError('QA fleet maxMillisecondsPerTick must be positive and finite, or Infinity');
 if(typeof now!=='function')throw new TypeError('QA fleet clock must be a function');
 if(typeof createAgent!=='function'||typeof serializeAgentState!=='function'||typeof restoreAgentState!=='function')throw new TypeError('QA fleet agent lifecycle callbacks must be functions');
 if(!Number.isFinite(cellSize)||cellSize<=0)throw new RangeError('QA fleet cellSize must be positive and finite');
 const perMap=clampInt(agentsPerMap,1,1000,200),budget=clampInt(maxStepsPerTick,1,10000,8),agentCount=mapIds.length*perMap;
 if(checkpointData!==null){
  const validCount=value=>Number.isSafeInteger(value)&&value>=0;
  const matchesLayout=!!checkpointData&&checkpointData.schemaVersion===1&&checkpointData.agentsPerMap===perMap&&JSON.stringify(checkpointData.mapIds)===JSON.stringify(mapIds)&&Array.isArray(checkpointData.agents)&&checkpointData.agents.length===agentCount;
  const validCounters=matchesLayout&&validCount(checkpointData.tick)&&validCount(checkpointData.totalSteps)&&validCount(checkpointData.totalErrors)&&Number.isSafeInteger(checkpointData.cursor)&&checkpointData.cursor>=0&&checkpointData.cursor<agentCount&&checkpointData.cursor===checkpointData.totalSteps%agentCount;
  const validAgents=validCounters&&checkpointData.agents.every((saved,index)=>{
   const expectedMapId=mapIds[Math.floor(index/perMap)],expectedAgentIndex=index%perMap;
   return !!saved&&typeof saved==='object'&&saved.mapId===expectedMapId&&saved.agentIndex===expectedAgentIndex&&validCount(saved.steps)&&validCount(saved.errors)&&saved.errors<=saved.steps&&validCount(saved.nonFinite)&&saved.nonFinite<=saved.steps&&validCount(saved.collisions)&&validCount(saved.offRoadSteps)&&saved.offRoadSteps<=saved.steps&&Number.isSafeInteger(saved.worldCollisionSteps??0)&&(saved.worldCollisionSteps??0)<=saved.steps&&Number.isSafeInteger(saved.renderedTerrainSteps??0)&&(saved.renderedTerrainSteps??0)<=saved.steps&&Array.isArray(saved.coverage)&&saved.coverage.every(cell=>typeof cell==='string')&&new Set(saved.coverage).size===saved.coverage.length&&saved.coverage.filter(cell=>cell.startsWith('road-node:')).length<=MAX_ROAD_GRAPH_NODES_PER_AGENT&&saved.coverage.filter(cell=>cell.startsWith('terrain:')).length<=MAX_TERRAIN_SURVEY_CELLS_PER_AGENT&&saved.coverage.filter(cell=>cell.startsWith('surface:')).length<=MAX_TERRAIN_SURFACES_PER_AGENT&&saved.coverage.filter(cell=>cell.startsWith('landform:')).length<=MAX_TERRAIN_LANDFORMS_PER_AGENT&&saved.coverage.filter(cell=>cell.startsWith('wheel-surface:')).length<=MAX_TERRAIN_WHEEL_SURFACES_PER_AGENT&&saved.coverage.filter(cell=>cell.startsWith('collision-source:')).length<=MAX_COLLISION_SOURCES_PER_AGENT&&saved.coverage.filter(cell=>cell.startsWith('offroad:')).length<=MAX_OFFROAD_SPATIAL_CELLS_PER_AGENT&&saved.coverage.filter(cell=>!['road-node:','terrain:','surface:','landform:','wheel-surface:','collision-source:','offroad:'].some(prefix=>cell.startsWith(prefix))).length<=MAX_SPATIAL_CELLS_PER_AGENT;
  });
  const totalSteps=validAgents?checkpointData.agents.reduce((sum,agent)=>sum+agent.steps,0):-1,totalErrors=validAgents?checkpointData.agents.reduce((sum,agent)=>sum+agent.errors,0):-1;
  if(!validAgents||!Number.isSafeInteger(totalSteps)||!Number.isSafeInteger(totalErrors)||totalSteps!==checkpointData.totalSteps||totalErrors!==checkpointData.totalErrors)throw new TypeError('QA fleet checkpoint does not match this fleet configuration or contains invalid telemetry');
 }
 const agents=[];
 for(const mapId of mapIds)for(let agentIndex=0;agentIndex<perMap;agentIndex++){
  const globalIndex=agents.length, saved=checkpointData?.agents?.[globalIndex]??null;
  if(saved&&(saved.mapId!==mapId||saved.agentIndex!==agentIndex||!Array.isArray(saved.coverage)))throw new TypeError('QA fleet checkpoint agent ordering is invalid');
  const state=saved?restoreAgentState({mapId,agentIndex,globalIndex,checkpointState:saved.state}):createAgent({mapId,agentIndex,globalIndex});
  agents.push({mapId,agentIndex,state,steps:finiteCount(saved?.steps),errors:finiteCount(saved?.errors),nonFinite:finiteCount(saved?.nonFinite),collisions:Number.isFinite(saved?.collisions)&&saved.collisions>=0?saved.collisions:0,offRoadSteps:finiteCount(saved?.offRoadSteps),worldCollisionSteps:finiteCount(saved?.worldCollisionSteps),renderedTerrainSteps:finiteCount(saved?.renderedTerrainSteps),coverage:new Set(saved?.coverage??[]),roadGraphCoverageCount:(saved?.coverage??[]).filter(cell=>cell.startsWith('road-node:')).length,last:null});
 }
 let cursor=clampInt(checkpointData?.cursor,0,agentCount-1,0),tick=finiteCount(checkpointData?.tick),totalSteps=finiteCount(checkpointData?.totalSteps),totalErrors=finiteCount(checkpointData?.totalErrors);
 function step(maxSteps=budget){
  const limit=clampInt(maxSteps,1,budget,budget),count=Math.min(limit,agents.length),processed=[];
  const timed=Number.isFinite(maxMillisecondsPerTick),startedAt=timed?now():0;
  if(timed&&!Number.isFinite(startedAt))throw new TypeError('QA fleet clock must return a finite timestamp');
  for(let n=0;n<count;n++){
   if(timed&&n>0){const currentTime=now();if(!Number.isFinite(currentTime))throw new TypeError('QA fleet clock must return a finite timestamp');if(currentTime-startedAt>=maxMillisecondsPerTick)break;}
   const globalIndex=cursor,agent=agents[globalIndex];cursor=(cursor+1)%agents.length;
   try{
    const sample=stepAgent(agent.state,{mapId:agent.mapId,agentIndex:agent.agentIndex,globalIndex,tick,step:agent.steps});
    agent.steps++;totalSteps++;
    if(sample&&typeof sample==='object'){
     agent.last=sample;
     if(sample.collisionSource==='rendered-world-static-grid')agent.worldCollisionSteps++;
     if(sample.terrainSurveySource==='rendered-ground-contact')agent.renderedTerrainSteps++;
     for(const [field,prefix,cap] of [['terrainSurfaceAtVehicle','surface:',MAX_TERRAIN_SURFACES_PER_AGENT],['terrainLandform','landform:',MAX_TERRAIN_LANDFORMS_PER_AGENT],['collisionSource','collision-source:',MAX_COLLISION_SOURCES_PER_AGENT]]){const category=normalizeTerrainCategory(sample[field]);if(category){const key=prefix+category;if(!agent.coverage.has(key)&&[...agent.coverage].filter(cell=>cell.startsWith(prefix)).length<cap)agent.coverage.add(key);}} for(const value of Array.isArray(sample.terrainWheelSurfaces)?sample.terrainWheelSurfaces:[]){const category=normalizeTerrainCategory(value);if(category){const key='wheel-surface:'+category;if(!agent.coverage.has(key)&&[...agent.coverage].filter(cell=>cell.startsWith('wheel-surface:')).length<MAX_TERRAIN_WHEEL_SURFACES_PER_AGENT)agent.coverage.add(key);}}
     if(sample.finite===false||['x','z','yaw','speed'].some(key=>sample[key]!==undefined&&!Number.isFinite(sample[key])))agent.nonFinite++;
     if(Number.isFinite(sample.collisions))agent.collisions+=Math.max(0,sample.collisions);
     if(sample.offRoad===true){agent.offRoadSteps++;if(Number.isFinite(sample.x)&&Number.isFinite(sample.z)){const offRoadKey='offroad:'+Math.floor(sample.x/cellSize)+':'+Math.floor(sample.z/cellSize);if(!agent.coverage.has(offRoadKey)&&[...agent.coverage].filter(cell=>cell.startsWith('offroad:')).length<MAX_OFFROAD_SPATIAL_CELLS_PER_AGENT)agent.coverage.add(offRoadKey);}}
     if(typeof sample.terrainSurveyCell==='string'&&/^\d+:\d+$/.test(sample.terrainSurveyCell)){const terrainKey='terrain:'+sample.terrainSurveyCell;if(!agent.coverage.has(terrainKey)&&[...agent.coverage].filter(cell=>cell.startsWith('terrain:')).length<MAX_TERRAIN_SURVEY_CELLS_PER_AGENT)agent.coverage.add(terrainKey);}
     if(typeof sample.roadGraphNodeId==='string'&&sample.roadGraphNodeId){const roadNodeKey='road-node:'+sample.roadGraphNodeId;if(!agent.coverage.has(roadNodeKey)&&agent.roadGraphCoverageCount<MAX_ROAD_GRAPH_NODES_PER_AGENT){agent.coverage.add(roadNodeKey);agent.roadGraphCoverageCount++;}}
     if(sample.offRoad!==true&&Number.isFinite(sample.x)&&Number.isFinite(sample.z)){const spatialKey=Math.floor(sample.x/cellSize)+':'+Math.floor(sample.z/cellSize);if(!agent.coverage.has(spatialKey)&&[...agent.coverage].filter(cell=>!['terrain:','road-node:','surface:','landform:','wheel-surface:','collision-source:'].some(prefix=>cell.startsWith(prefix))).length<MAX_SPATIAL_CELLS_PER_AGENT)agent.coverage.add(spatialKey);}
    }
    processed.push({mapId:agent.mapId,agentIndex:agent.agentIndex,ok:true});
   }catch(error){
    agent.steps++;agent.errors++;totalSteps++;totalErrors++;
    agent.last={error:String(error?.message||error)};
    processed.push({mapId:agent.mapId,agentIndex:agent.agentIndex,ok:false});
   }
  }
  tick++;
  const endedAt=timed?now():startedAt;
  if(timed&&!Number.isFinite(endedAt))throw new TypeError('QA fleet clock must return a finite timestamp');
  const elapsedMs=timed?Math.max(0,endedAt-startedAt):0;
  return Object.freeze({tick,processed:processed.length,limit,elapsedMs,timeBudgetMs:maxMillisecondsPerTick,timeBudgetExceeded:timed&&elapsedMs>=maxMillisecondsPerTick,processedAgents:Object.freeze(processed),nextAgent:cursor});
 }
 function snapshot(){
  const maps=mapIds.map(mapId=>{
   const group=agents.filter(agent=>agent.mapId===mapId),coverage=new Set(group.flatMap(agent=>[...agent.coverage]));
   const terrainSurveyCells=new Set([...coverage].filter(cell=>cell.startsWith('terrain:')).map(cell=>cell.slice(8))).size;
   const roadGraphNodeCount=new Set([...coverage].filter(cell=>cell.startsWith('road-node:')).map(cell=>cell.slice(10))).size;
   const offRoadCoverageCells=new Set([...coverage].filter(cell=>cell.startsWith('offroad:'))).size;
   const routeCoverageCells=coverage.size-terrainSurveyCells-roadGraphNodeCount-offRoadCoverageCells-new Set([...coverage].filter(cell=>['surface:','landform:','wheel-surface:','collision-source:'].some(prefix=>cell.startsWith(prefix)))).size;
   const terrainSurfaceCount=new Set([...coverage].filter(cell=>cell.startsWith('surface:')).map(cell=>cell.slice(8))).size;
   const terrainLandformCount=new Set([...coverage].filter(cell=>cell.startsWith('landform:')).map(cell=>cell.slice(9))).size;
   const terrainWheelSurfaceCount=new Set([...coverage].filter(cell=>cell.startsWith('wheel-surface:')).map(cell=>cell.slice(14))).size;
   const collisionSourceCount=new Set([...coverage].filter(cell=>cell.startsWith('collision-source:')).map(cell=>cell.slice(16))).size;
   return Object.freeze({mapId,agents:group.length,steps:group.reduce((sum,a)=>sum+a.steps,0),errors:group.reduce((sum,a)=>sum+a.errors,0),nonFinite:group.reduce((sum,a)=>sum+a.nonFinite,0),collisions:group.reduce((sum,a)=>sum+a.collisions,0),offRoadSteps:group.reduce((sum,a)=>sum+a.offRoadSteps,0),worldCollisionSteps:group.reduce((sum,a)=>sum+a.worldCollisionSteps,0),worldCollisionAgents:group.filter(a=>a.worldCollisionSteps>0).length,renderedTerrainSteps:group.reduce((sum,a)=>sum+a.renderedTerrainSteps,0),renderedTerrainAgents:group.filter(a=>a.renderedTerrainSteps>0).length,coveredCells:coverage.size,offRoadCoverageCells,terrainSurveyCells,terrainSurfaceCount,terrainLandformCount,terrainWheelSurfaceCount,collisionSourceCount,roadGraphNodeCount,routeCoverageCells,agentsStepped:group.filter(a=>a.steps>0).length,minAgentSteps:Math.min(...group.map(a=>a.steps)),maxAgentSteps:Math.max(...group.map(a=>a.steps))});
  });
  return Object.freeze({agentCount:agents.length,agentsPerMap:perMap,mapCount:mapIds.length,maxStepsPerTick:budget,maxMillisecondsPerTick,tick,totalSteps,totalErrors,nextAgent:cursor,maps:Object.freeze(maps)});
 }
 function agentTelemetry(){
  return Object.freeze(agents.map((agent,globalIndex)=>{
   const sample=agent.last&&typeof agent.last==='object'?agent.last:null;
   const last=sample?Object.freeze({
    ...(typeof sample.error==='string'?{error:sample.error}:{}),
    ...(typeof sample.behavior==='string'?{behavior:sample.behavior}:{}),
    ...(typeof sample.worldChunkKey==='string'?{worldChunkKey:sample.worldChunkKey}:{}),
    ...(Number.isSafeInteger(sample.worldChunkX)?{worldChunkX:sample.worldChunkX}:{}),
    ...(Number.isSafeInteger(sample.worldChunkZ)?{worldChunkZ:sample.worldChunkZ}:{}),
    ...(Number.isSafeInteger(sample.routeIndex)?{routeIndex:sample.routeIndex}:{}),
    ...(typeof sample.routeKind==='string'?{routeKind:sample.routeKind}:{}),
    ...(typeof sample.roadGraphNodeId==='string'?{roadGraphNodeId:sample.roadGraphNodeId}:{}),
    ...(Number.isFinite(sample.roadGraphNodeDistance)?{roadGraphNodeDistance:sample.roadGraphNodeDistance}:{}),
    ...(Number.isSafeInteger(sample.roadGraphNodeDegree)?{roadGraphNodeDegree:sample.roadGraphNodeDegree}:{}),
    ...(Number.isFinite(sample.routeWidth)?{routeWidth:sample.routeWidth}:{}),
    ...(typeof sample.collisionSource==='string'?{collisionSource:sample.collisionSource}:{}),
    ...(typeof sample.terrainSurveySource==='string'?{terrainSurveySource:sample.terrainSurveySource}:{}),
    ...(Number.isFinite(sample.terrainMacroHeightAtVehicle)?{terrainMacroHeightAtVehicle:sample.terrainMacroHeightAtVehicle}:{}),
    ...(Number.isFinite(sample.terrainGroundContactHeightAtVehicle)?{terrainGroundContactHeightAtVehicle:sample.terrainGroundContactHeightAtVehicle}:{}),
    ...(Number.isFinite(sample.terrainGroundContactOffsetAtVehicle)?{terrainGroundContactOffsetAtVehicle:sample.terrainGroundContactOffsetAtVehicle}:{}),
    ...(Number.isFinite(sample.terrainGroundContactHeightEstimate)?{terrainGroundContactHeightEstimate:sample.terrainGroundContactHeightEstimate}:{}),
    ...(typeof sample.terrainSurveyCell==='string'?{terrainSurveyCell:sample.terrainSurveyCell}:{}),
    ...(Number.isSafeInteger(sample.terrainSurveyIndex)?{terrainSurveyIndex:sample.terrainSurveyIndex}:{}),
    ...(Number.isSafeInteger(sample.terrainSurveyCount)?{terrainSurveyCount:sample.terrainSurveyCount}:{}),
    ...(Number.isFinite(sample.terrainSurveyX)?{terrainSurveyX:sample.terrainSurveyX}:{}),
    ...(Number.isFinite(sample.terrainSurveyZ)?{terrainSurveyZ:sample.terrainSurveyZ}:{}),
    ...(Number.isFinite(sample.terrainBiomeHeightEstimate)?{terrainBiomeHeightEstimate:sample.terrainBiomeHeightEstimate}:{}),
    ...(Number.isFinite(sample.terrainSlopeEstimate)?{terrainSlopeEstimate:sample.terrainSlopeEstimate}:{}),
    ...(typeof sample.terrainSurface==='string'?{terrainSurface:sample.terrainSurface}:{}),
    ...(typeof sample.terrainSurfaceAtVehicle==='string'?{terrainSurfaceAtVehicle:sample.terrainSurfaceAtVehicle}:{}),
    ...(Array.isArray(sample.terrainWheelSurfaces)?{terrainWheelSurfaces:Object.freeze(sample.terrainWheelSurfaces.filter(value=>typeof value==='string'))}:{}),
    ...(Number.isSafeInteger(sample.terrainWheelSurfaceCount)?{terrainWheelSurfaceCount:sample.terrainWheelSurfaceCount}:{}),
    ...(typeof sample.terrainLandform==='string'?{terrainLandform:sample.terrainLandform}:{}),
    ...(Number.isFinite(sample.x)?{x:sample.x}:{}),
    ...(Number.isFinite(sample.z)?{z:sample.z}:{}),
    ...(Number.isFinite(sample.yaw)?{yaw:sample.yaw}:{}),
    ...(Number.isFinite(sample.speed)?{speed:sample.speed}:{}),
    ...(typeof sample.finite==='boolean'?{finite:sample.finite}:{}),
    ...(typeof sample.offRoad==='boolean'?{offRoad:sample.offRoad}:{}),
    ...(Number.isFinite(sample.collisions)?{collisions:sample.collisions}:{}),
    ...(typeof sample.drifting==='boolean'?{drifting:sample.drifting}:{}),
    ...(Number.isFinite(sample.damage)?{damage:sample.damage}:{}),
    ...(Number.isFinite(sample.maxDeviation)?{maxDeviation:sample.maxDeviation}:{}),
    ...(Number.isFinite(sample.maxSpeed)?{maxSpeed:sample.maxSpeed}:{}),
    ...(Number.isFinite(sample.recoveries)?{recoveries:sample.recoveries}:{}),
    ...(Number.isFinite(sample.driftSteps)?{driftSteps:sample.driftSteps}:{}),
    ...(Number.isFinite(sample.routeProgress)?{routeProgress:sample.routeProgress}:{}),
    ...(Number.isFinite(sample.routeLength)?{routeLength:sample.routeLength}:{})
   }):null;
   const terrainSurveyCells=[...agent.coverage].filter(cell=>cell.startsWith('terrain:')).length;
   const offRoadCoverageCells=[...agent.coverage].filter(cell=>cell.startsWith('offroad:')).length;
   const roadGraphNodes=[...agent.coverage].filter(cell=>cell.startsWith('road-node:')).length;
   const terrainSurfaces=[...agent.coverage].filter(cell=>cell.startsWith('surface:')).length;
   const terrainLandforms=[...agent.coverage].filter(cell=>cell.startsWith('landform:')).length;
   const terrainWheelSurfaces=[...agent.coverage].filter(cell=>cell.startsWith('wheel-surface:')).length;
   const collisionSources=[...agent.coverage].filter(cell=>cell.startsWith('collision-source:')).length;
   return Object.freeze({globalIndex,mapId:agent.mapId,agentIndex:agent.agentIndex,steps:agent.steps,errors:agent.errors,nonFinite:agent.nonFinite,collisions:agent.collisions,offRoadSteps:agent.offRoadSteps,worldCollisionSteps:agent.worldCollisionSteps,renderedTerrainSteps:agent.renderedTerrainSteps,coveredCells:agent.coverage.size,offRoadCoverageCells,terrainSurveyCells,terrainSurfaces,terrainLandforms,terrainWheelSurfaces,collisionSources,roadGraphNodes,last});
  }));
 }
 function checkpoint(){
  return Object.freeze({schemaVersion:1,mapIds:Object.freeze([...mapIds]),agentsPerMap:perMap,cursor,tick,totalSteps,totalErrors,agents:Object.freeze(agents.map(agent=>Object.freeze({mapId:agent.mapId,agentIndex:agent.agentIndex,steps:agent.steps,errors:agent.errors,nonFinite:agent.nonFinite,collisions:agent.collisions,offRoadSteps:agent.offRoadSteps,worldCollisionSteps:agent.worldCollisionSteps,renderedTerrainSteps:agent.renderedTerrainSteps,coverage:Object.freeze([...agent.coverage]),state:serializeAgentState(agent.state,{mapId:agent.mapId,agentIndex:agent.agentIndex,globalIndex:agents.indexOf(agent)})})))});
 }
 return Object.freeze({step,snapshot,agentTelemetry,checkpoint});
}
