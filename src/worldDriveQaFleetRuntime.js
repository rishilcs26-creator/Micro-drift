// Isolated, time-sliced map-wide QA fleet. No agent shares the player's engine.
import {MacroDriftEngine} from './engine.js';
import {createMspWorldConfig,worldToMspChunk,mspChunkKey} from './mspWorldFoundation.js?v=build-594-world-foundations-1';
import {MAPS,buildTrackGeometry,buildOpenWorldGeometry} from './maps.js?v=build-590-remote-lookout-discoveries-1&build-595-lookout-route-integration-1';
import {createWorldDriveQaRoutePlans,getWorldDriveQaRouteForAgent} from './worldDriveQaRoutePlan.js?v=build-587-generated-road-live-collider-exact-terrain-qa-1';
import {getOpenWorldDestinationProfile} from './openWorldDestinationProfiles.js?v=destination-topologies-1';
import {sampleOpenWorldLandform} from './openWorldLandforms.js?v=domain-warped-fbm-2';
import {createOpenWorldTerrainPlan,openWorldSurfaceAt} from './openWorldTerrain.js?v=open-world-terrain-1';
import {createWorldDriveQaSurveyPlan} from './worldDriveQaSurvey.js?v=build-573-worldwide-terrain-survey-1&build-583-rendered-ground-survey-1';
import {nearestRouteRecoveryPose} from './routeRecovery.js';
import {createWorldDriveQaFleet} from './worldDriveQaFleet.js?v=build-573-worldwide-terrain-survey-1&build-582-live-world-collision-qa-1&build-583-rendered-ground-survey-1&build-587-generated-road-live-collider-exact-terrain-qa-1&build-594-msp-world-foundations-1';
import {createWorldDriveQaFleetCheckpointStore} from './worldDriveQaFleetCheckpointStore.js';
import {createMspRoadGraph} from './mspRoadGraph.js?v=build-254-road-graph-qa-coverage-1';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const wrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const QA_AGENT_PROFILES=Object.freeze([
 Object.freeze({name:'line-follow',speedScale:1,lateralScale:0,probe:false,drift:false}),
 Object.freeze({name:'high-speed',speedScale:1.22,lateralScale:0,probe:false,drift:false}),
 Object.freeze({name:'drift-entry',speedScale:.92,lateralScale:.55,probe:true,drift:true}),
 Object.freeze({name:'off-road-probe',speedScale:.72,lateralScale:2.15,probe:true,drift:false}),
 Object.freeze({name:'road-shoulder',speedScale:.88,lateralScale:1.25,probe:true,drift:false}),
 Object.freeze({name:'slalom',speedScale:.82,lateralScale:.9,probe:true,drift:false,slalom:true})
]);

function buildMapContext(mapId,terrainSamplers=null){
 const map=MAPS[mapId];if(!map)throw new RangeError('Unknown QA fleet map: '+mapId);
 const layout=buildOpenWorldGeometry(map),routes=createWorldDriveQaRoutePlans(layout.ribbons),routeGeometry=buildTrackGeometry(map),roadGraph=createMspRoadGraph({mapId,roads:layout.roads,snapTolerance:1.5});
 const mapIndex=Object.keys(MAPS).indexOf(mapId),destination=getOpenWorldDestinationProfile(mapId),worldConfig=createMspWorldConfig({mapId,seed:mapIndex+1});
 const terrainPlan=createOpenWorldTerrainPlan({halfExtent:worldConfig.halfExtent,tileSize:worldConfig.terrainTileSize,baseSurface:map.offroad,seed:worldConfig.seed});
 const getTerrainSampler=()=>terrainSamplers?.get(mapId)??null;
 const sampleHeight=(x,z)=>{const sampler=getTerrainSampler();return sampler?sampler.heightAt(x,z):sampleOpenWorldLandform(destination.landform,x,z,mapIndex+211)*destination.relief;};
 const sampleGroundContactHeight=(x,z)=>{const sampler=getTerrainSampler();return sampler?sampler.groundContactHeightAt(x,z):sampleHeight(x,z);};
 const sampleSurface=(x,z)=>{const sampler=getTerrainSampler();return sampler?sampler.surfaceAt(x,z):openWorldSurfaceAt(x,z,terrainPlan);};
 const survey=createWorldDriveQaSurveyPlan({extent:worldConfig.halfExtent,spacing:250,gradientSpacing:25,heightAt:sampleHeight,groundContactHeightAt:sampleGroundContactHeight,heightSourceAt:()=>getTerrainSampler()?'rendered-ground-contact':'biome-envelope',surfaceAt:sampleSurface});
 const surfaceAt=sampleSurface;
 return Object.freeze({map,routes,routeCount:routes.length,roadGraph,bounds:{colliders:routeGeometry.colliders},survey,landform:destination.landform,surfaceAt,worldConfig});
}
function distanceToRoute(x,z,segments){
 let best=Infinity;
 for(const segment of segments){
  const dx=segment.b[0]-segment.a[0],dz=segment.b[1]-segment.a[1],lengthSquared=dx*dx+dz*dz;
  const t=lengthSquared?clamp(((x-segment.a[0])*dx+(z-segment.a[1])*dz)/lengthSquared,0,1):0;
  best=Math.min(best,Math.hypot(x-segment.a[0]-dx*t,z-segment.a[1]-dz*t));
 }
 return best;
}
function defaultScheduleIdle(callback){
 if(typeof globalThis.requestIdleCallback==='function')return {kind:'idle',id:globalThis.requestIdleCallback(callback,{timeout:1000})};
 return {kind:'timeout',id:setTimeout(()=>callback({didTimeout:true,timeRemaining:()=>0}),120)};
}
function defaultCancelIdle(handle){
 if(!handle)return;
 if(handle.kind==='idle'&&typeof globalThis.cancelIdleCallback==='function')globalThis.cancelIdleCallback(handle.id);
 else clearTimeout(handle.id);
}
function initialAgentState({mapId,agentIndex}){
 return {mapId,agentIndex,routeIndex:null,engine:null,restoredPose:null,progress:null,lastOdometer:0,lastCollisionCount:0,stuckFrames:0,recoveries:0,maxDeviation:0,maxSpeed:0,driftSteps:0};
}
function restoreAgentState({mapId,agentIndex,checkpointState}){
 const state=initialAgentState({mapId,agentIndex});
 if(!checkpointState||typeof checkpointState!=='object')return state;
 state.routeIndex=Number.isSafeInteger(checkpointState.routeIndex)&&checkpointState.routeIndex>=0?checkpointState.routeIndex:null;
 if(state.routeIndex===null)return state;
 state.progress=Number.isFinite(checkpointState.progress)&&checkpointState.progress>=0?checkpointState.progress:null;
 state.lastOdometer=Math.max(0,finite(checkpointState.lastOdometer));
 state.stuckFrames=Math.max(0,Math.floor(finite(checkpointState.stuckFrames)));
 state.recoveries=Math.max(0,Math.floor(finite(checkpointState.recoveries)));
 state.maxDeviation=Math.max(0,finite(checkpointState.maxDeviation));
 state.maxSpeed=Math.max(0,finite(checkpointState.maxSpeed));
 state.driftSteps=Math.max(0,Math.floor(finite(checkpointState.driftSteps)));
 state.restoredPose=checkpointState.pose&&typeof checkpointState.pose==='object'?checkpointState.pose:null;
 return state;
}
function serializeAgentState(state){
 const engine=state.engine;
 const pose=engine?{
  x:finite(engine.x),z:finite(engine.z),yaw:finite(engine.yaw),speed:finite(engine.speed),
  vx:finite(engine.vx),vz:finite(engine.vz),distance:Math.max(0,finite(engine.distance)),
  collisionCount:Math.max(0,Math.floor(finite(engine.collisionCount))),damage:Math.max(0,finite(engine.damage))
 }:state.restoredPose;
 return {routeIndex:state.routeIndex,progress:state.progress,lastOdometer:state.lastOdometer,stuckFrames:state.stuckFrames,recoveries:state.recoveries,maxDeviation:state.maxDeviation,maxSpeed:state.maxSpeed,driftSteps:state.driftSteps,pose:pose?{...pose}:null};
}

export function createWorldDriveQaFleetRuntime({
 mapIds=Object.keys(MAPS),agentsPerMap=200,maxStepsPerTick=8,maxMillisecondsPerTick=4,
 cellSize=250,dt=1/60,storage=null,checkpointIntervalTicks=600,
 isPlayerActive=()=>false,getStepBudget=null,scheduleIdle=defaultScheduleIdle,cancelIdle=defaultCancelIdle,
 engineFactory=()=>new MacroDriftEngine(),contextFactory=null,onTick=()=>{},
 now=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now()
}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>.1)throw new RangeError('QA fleet timestep must be positive and no greater than 0.1 seconds');
 if(!Number.isSafeInteger(checkpointIntervalTicks)||checkpointIntervalTicks<1)throw new RangeError('QA fleet checkpoint interval must be a positive integer');
 if(typeof isPlayerActive!=='function'||(getStepBudget!==null&&typeof getStepBudget!=='function')||typeof scheduleIdle!=='function'||typeof cancelIdle!=='function'||typeof engineFactory!=='function'||(contextFactory!==null&&typeof contextFactory!=='function')||typeof onTick!=='function')throw new TypeError('QA fleet runtime callbacks must be functions');
 const terrainSamplers=new Map(),createContext=typeof contextFactory==='function'?contextFactory:mapId=>buildMapContext(mapId,terrainSamplers);
 const contexts=new Map(),baseContexts=new Map(),mapCollisionQueries=new Map();
 const applyCollisionQuery=(mapId,base)=>{
  const query=mapCollisionQueries.get(mapId);if(!query)return base;
  const route=base.bounds?.colliders??{};
  const colliders=Object.freeze({spatialGrid:query.spatialGrid,dynamicSegments:Object.freeze([...(route.segments||[]),...query.dynamicSegments]),dynamicCircles:Object.freeze([...(route.circles||[]),...query.dynamicCircles])});
  return Object.freeze({...base,bounds:Object.freeze({...base.bounds,colliders})});
 };
 const getContext=mapId=>{if(!baseContexts.has(mapId)){const base=createContext(mapId);baseContexts.set(mapId,base);contexts.set(mapId,applyCollisionQuery(mapId,base));}return contexts.get(mapId);};
 function setMapCollisionQuery(mapId,query){
  if(!mapIds.includes(mapId))throw new RangeError('QA collision query map is not in this fleet');
  if(query===null)mapCollisionQueries.delete(mapId);else{
   if(!query||typeof query!=='object'||!query.spatialGrid||!(query.spatialGrid.cells instanceof Map)||!Array.isArray(query.dynamicSegments??[])||!Array.isArray(query.dynamicCircles??[]))throw new TypeError('QA collision query must contain a spatial grid and optional dynamic collider arrays');
   mapCollisionQueries.set(mapId,Object.freeze({spatialGrid:query.spatialGrid,dynamicSegments:[...(query.dynamicSegments??[])],dynamicCircles:[...(query.dynamicCircles??[])]}));
  }
  if(baseContexts.has(mapId))contexts.set(mapId,applyCollisionQuery(mapId,baseContexts.get(mapId)));
  return true;
 }
 function clearMapCollisionQueries(){const count=mapCollisionQueries.size;mapCollisionQueries.clear();for(const [mapId,base] of baseContexts)contexts.set(mapId,base);return count;}
 function setMapTerrainSampler(mapId,sampler){
  if(!mapIds.includes(mapId))throw new RangeError('QA terrain sampler map is not in this fleet');
  if(!sampler||typeof sampler!=='object'||typeof sampler.heightAt!=='function'||typeof (sampler.groundContactHeightAt??sampler.heightAt)!=='function'||typeof sampler.surfaceAt!=='function')throw new TypeError('QA terrain sampler requires height, ground-contact and surface callbacks');
  terrainSamplers.set(mapId,Object.freeze({heightAt:sampler.heightAt,groundContactHeightAt:sampler.groundContactHeightAt??sampler.heightAt,surfaceAt:sampler.surfaceAt}));return true;
 }
 function clearMapTerrainSamplers(){const count=terrainSamplers.size;terrainSamplers.clear();return count;}
 let checkpointStore=null,checkpointData=null,loadPersistenceError=null,loadedPersistenceSource='none';
 if(storage){
  try{
   checkpointStore=createWorldDriveQaFleetCheckpointStore({storage,maxSerializedLength:4*1024*1024});
   const loaded=checkpointStore.loadResult();
   if(loaded){checkpointData=loaded.checkpoint;loadedPersistenceSource=loaded.source;}
  }catch(error){loadPersistenceError=String(error?.message||error);}
 }
 const createAgent=initialAgentState;
 const stepAgent=(state,{mapId,agentIndex,step})=>{
  const context=getContext(mapId),{map,routes,roadGraph,bounds,survey,landform,surfaceAt}=context,worldConfig=context.worldConfig??createMspWorldConfig({mapId,seed:Object.keys(MAPS).indexOf(mapId)+1});
  const route=Number.isSafeInteger(state.routeIndex)&&state.routeIndex>=0&&state.routeIndex<routes.length?routes[state.routeIndex]:getWorldDriveQaRouteForAgent(routes,agentIndex);
  if(state.routeIndex===null||state.routeIndex>=routes.length){state.progress=null;state.restoredPose=null;state.lastOdometer=0;state.lastCollisionCount=0;}
  state.routeIndex=route.sourceIndex;
  const {segments,totalLength,pointAt}=route;
  if(!state.engine){
   if(!Number.isFinite(state.progress))state.progress=totalLength*(agentIndex+.5)/agentsPerMap;
   const spawn=pointAt(state.progress),ahead=pointAt(state.progress+1),spawnYaw=Math.atan2(ahead[0]-spawn[0],ahead[1]-spawn[1]);
   const engine=engineFactory();
   engine.reset({x:state.restoredPose?.x??spawn[0],z:state.restoredPose?.z??spawn[1],yaw:state.restoredPose?.yaw??spawnYaw});
   if(state.restoredPose){
    const pose=state.restoredPose,speed=finite(pose.speed);
    engine.speed=speed;engine.vx=finite(pose.vx,Math.sin(engine.yaw)*speed);engine.vz=finite(pose.vz,Math.cos(engine.yaw)*speed);
    engine.distance=Math.max(0,finite(pose.distance));engine.collisionCount=Math.max(0,Math.floor(finite(pose.collisionCount)));engine.damage=Math.max(0,finite(pose.damage));
   }
   state.engine=engine;state.lastOdometer=Math.max(0,finite(engine.distance));state.lastCollisionCount=Math.max(0,Math.floor(finite(engine.collisionCount)));state.restoredPose=null;
  }
  const engine=state.engine,odometerDelta=Math.max(0,finite(engine.distance)-state.lastOdometer);
  state.lastOdometer=finite(engine.distance);
  const predictedProgress=state.progress+odometerDelta;
  let best={distance:Infinity,score:Infinity,progress:predictedProgress};
  for(const segment of segments){
   const dx=segment.b[0]-segment.a[0],dz=segment.b[1]-segment.a[1],lengthSquared=dx*dx+dz*dz;
   const t=lengthSquared?clamp(((engine.x-segment.a[0])*dx+(engine.z-segment.a[1])*dz)/lengthSquared,0,1):0;
   const projected=segment.start+segment.length*t;
   let delta=projected-predictedProgress;
   if(delta< -totalLength/2)delta+=totalLength;else if(delta>totalLength/2)delta-=totalLength;
   const forwardWindow=Math.max(22,Math.min(70,segment.length*.12+18));
   if(delta< -18||delta>forwardWindow)continue;
   const px=segment.a[0]+dx*t,pz=segment.a[1]+dz*t,distance=Math.hypot(engine.x-px,engine.z-pz);
   const routeYaw=Math.atan2(dx,dz),headingError=Math.abs(wrap(engine.yaw-routeYaw));
   const score=distance+Math.abs(delta)*.035+headingError*.8;
   if(score<best.score)best={distance,score,progress:predictedProgress+delta};
  }
  state.progress=Math.max(state.progress,predictedProgress);
  if(Number.isFinite(best.distance)&&best.distance<route.width+4)state.progress=Math.max(state.progress,Math.min(best.progress,predictedProgress+12));
  const lookahead=clamp(6.5+Math.abs(engine.speed)*.32,6.5,12.5),base=pointAt(state.progress+lookahead);
  const near=pointAt(state.progress+3),far=pointAt(state.progress+15),routeYaw=Math.atan2(far[0]-near[0],far[1]-near[1]);
  const profile=QA_AGENT_PROFILES[agentIndex%QA_AGENT_PROFILES.length];
  const phase=(step+agentIndex*37)%900,probeActive=profile.probe&&phase<360;
  const probeWave=probeActive?Math.sin(Math.PI*phase/360):0;
  const probeSign=agentIndex%2?1:-1;
  const lateralOffset=profile.lateralScale?probeSign*(route.width*profile.lateralScale+(profile.name==='off-road-probe'?10:2))*probeWave*(profile.slalom?Math.sin(phase/360*Math.PI*2):1):0;
  const target=[base[0]-Math.cos(routeYaw)*lateralOffset,base[1]+Math.sin(routeYaw)*lateralOffset];
  const dx=target[0]-engine.x,dz=target[1]-engine.z,lateral=dx*(-Math.cos(engine.yaw))+dz*Math.sin(engine.yaw),look=Math.max(3.5,Math.hypot(dx,dz));
  const curvature=2*lateral/(look*look),headingNear=Math.atan2(near[0]-pointAt(state.progress)[0],near[1]-pointAt(state.progress)[1]);
  const headingFar=Math.atan2(far[0]-near[0],far[1]-near[1]),upcomingTurn=Math.abs(wrap(headingFar-headingNear));
  const targetHeading=Math.atan2(dx,dz),targetHeadingError=wrap(targetHeading-engine.yaw),maxSteerAngle=finite(engine.config?.maxSteerAngle,.55);
  const steer=clamp(-targetHeadingError/maxSteerAngle*1.15,-1,1);
  const baseTargetSpeed=15.5/(1+Math.abs(curvature)*5.5+Math.abs(targetHeadingError)*.72+upcomingTurn*.55);
  const targetSpeed=clamp(baseTargetSpeed*profile.speedScale,3.5,18.5);
  const speedError=targetSpeed-engine.speed,throttle=speedError>0?clamp(speedError*.58,.28,1):0,brake=speedError<-.35?clamp((-speedError-.35)*.34,0,.82):0;
  const beforeCollisions=Math.max(0,Math.floor(finite(engine.collisionCount)));
  const handbrake=profile.drift&&upcomingTurn>.12&&engine.speed>6.5;
  const collisionSource=mapCollisionQueries.has(mapId)?'rendered-world-static-grid':'route-geometry';
  const terrainSampler=terrainSamplers.get(mapId);
  const sim=engine.step(dt,{throttle,steer,brake,handbrake,boost:false,surface:map.offroad,surfaceAt,terrainHeightAt:terrainSampler?.groundContactHeightAt,terrainGradeAt:terrainSampler?.heightAt},bounds);
  const collisions=Math.max(0,Math.floor(finite(engine.collisionCount))-beforeCollisions),damage=Math.max(0,finite(engine.damage));
  state.stuckFrames=Math.abs(sim.speed)<.22?state.stuckFrames+1:0;
  if(state.stuckFrames>180&&state.recoveries<3){
   const pose=nearestRouteRecoveryPose(route.recoveryRoute,sim.x,sim.z,4.5);
   if(pose){engine.reset({x:pose.x,z:pose.z,yaw:pose.yaw});state.progress+=2;state.lastOdometer=Math.max(0,finite(engine.distance));state.lastCollisionCount=Math.max(0,Math.floor(finite(engine.collisionCount)));state.recoveries++;state.stuckFrames=0;}
  }
  const deviation=distanceToRoute(sim.x,sim.z,segments);
  state.maxDeviation=Math.max(state.maxDeviation,deviation);state.maxSpeed=Math.max(state.maxSpeed,Math.abs(sim.speed));if(sim.drifting)state.driftSteps++;
  const sampleFinite=[sim.x,sim.z,sim.yaw,sim.speed,sim.rpm].every(Number.isFinite);
  const terrainSurvey=survey.sample((agentIndex+step*agentsPerMap)%survey.sampleCount),terrainSurfaceAtVehicle=surfaceAt(sim.x,sim.z),terrainMacroHeightAtVehicle=terrainSampler?finite(terrainSampler.heightAt(sim.x,sim.z),NaN):null,terrainGroundContactHeightAtVehicle=terrainSampler?finite(terrainSampler.groundContactHeightAt(sim.x,sim.z),NaN):null,terrainGroundContactOffsetAtVehicle=Number.isFinite(terrainMacroHeightAtVehicle)&&Number.isFinite(terrainGroundContactHeightAtVehicle)?terrainGroundContactHeightAtVehicle-terrainMacroHeightAtVehicle:null;
  const wheelSurfaces=Array.isArray(sim.suspension)?sim.suspension.map(wheel=>wheel?.surface||terrainSurfaceAtVehicle):[],worldChunk=worldToMspChunk(sim.x,sim.z,worldConfig.chunkSize),nearestRoadNode=roadGraph?.findNearestNode(sim.x,sim.z)??null;
  return {worldChunkKey:mspChunkKey(mapId,worldChunk.x,worldChunk.z),worldChunkX:worldChunk.x,worldChunkZ:worldChunk.z,behavior:profile.name,collisionSource,x:sim.x,z:sim.z,yaw:sim.yaw,speed:sim.speed,rpm:sim.rpm,finite:sampleFinite,offRoad:deviation>route.width*.5,collisions,drifting:!!sim.drifting,damage,maxDeviation:state.maxDeviation,maxSpeed:state.maxSpeed,recoveries:state.recoveries,driftSteps:state.driftSteps,routeProgress:((state.progress%totalLength)+totalLength)%totalLength,routeLength:totalLength,routeIndex:route.sourceIndex,routeKind:route.kind,routeWidth:route.width,roadGraphNodeId:nearestRoadNode?.node.id??null,roadGraphNodeDistance:nearestRoadNode?.distance??null,roadGraphNodeDegree:nearestRoadNode?.node.degree??null,terrainSurveyCell:terrainSurvey.cell,terrainSurveyIndex:terrainSurvey.index,terrainSurveyCount:survey.sampleCount,terrainSurveyX:terrainSurvey.x,terrainSurveyZ:terrainSurvey.z,terrainBiomeHeightEstimate:terrainSurvey.heightEstimate,terrainGroundContactHeightEstimate:terrainSurvey.groundContactHeightEstimate,terrainSurveySource:terrainSurvey.heightSource,terrainMacroHeightAtVehicle,terrainGroundContactHeightAtVehicle,terrainGroundContactOffsetAtVehicle,terrainSlopeEstimate:terrainSurvey.gradeEstimate,terrainSurface:terrainSurvey.surface,terrainSurfaceAtVehicle,terrainWheelSurfaces:wheelSurfaces,terrainWheelSurfaceCount:new Set(wheelSurfaces).size,terrainLandform:landform};
 };
 const fleet=createWorldDriveQaFleet({mapIds,agentsPerMap,maxStepsPerTick,maxMillisecondsPerTick,cellSize,now,checkpointData,createAgent,stepAgent,serializeAgentState,restoreAgentState});
 let running=false,pendingHandle=null,lastStep=null,lastStepBudget=0,tickCount=0,lastPersistenceError=loadPersistenceError,lastPersistenceSource=loadedPersistenceSource;
 function persistIfDue(){
  if(!checkpointStore||tickCount%checkpointIntervalTicks!==0)return;
  try{checkpointStore.save(fleet.checkpoint());lastPersistenceError=null;lastPersistenceSource='primary';}
  catch(error){lastPersistenceError=String(error?.message||error);}
 }
 function runScheduled(){
  pendingHandle=null;if(!running)return;
  let active=false;try{active=!!isPlayerActive();}catch{}
  try{let requested=active?2:maxStepsPerTick;if(getStepBudget){try{requested=getStepBudget({playerActive:active,maxStepsPerTick,defaultSteps:requested});}catch{}}const limit=clamp(Number.isFinite(requested)?Math.floor(requested):1,1,maxStepsPerTick);lastStepBudget=limit;lastStep=fleet.step(limit);tickCount++;persistIfDue();try{onTick(lastStep);}catch{}}
  catch(error){lastPersistenceError=String(error?.message||error);}
  if(running)pendingHandle=scheduleIdle(runScheduled);
 }
 function start(){if(running)return false;running=true;pendingHandle=scheduleIdle(runScheduled);return true;}
 function stop(){if(!running)return false;running=false;if(pendingHandle!==null)cancelIdle(pendingHandle);pendingHandle=null;return true;}
 function tickOnce(limit=maxStepsPerTick){lastStepBudget=clamp(Number.isFinite(limit)?Math.floor(limit):1,1,maxStepsPerTick);lastStep=fleet.step(lastStepBudget);tickCount++;persistIfDue();return lastStep;}
 function snapshot(){const roadGraphs=Object.freeze([...baseContexts].map(([mapId,context])=>Object.freeze({mapId,snapshot:context.roadGraph?.snapshot??null})));return Object.freeze({...fleet.snapshot(),roadGraphs,running,lastStepBudget,persistence:{enabled:!!checkpointStore,source:lastPersistenceSource,error:lastPersistenceError},lastStep});}
 function agentTelemetry(){return fleet.agentTelemetry();}
 function checkpoint(){return fleet.checkpoint();}
 function clearCheckpoint(){return checkpointStore?.clear()??Object.freeze({cleared:false,key:null,backupKey:null});}
 return Object.freeze({start,stop,tickOnce,snapshot,agentTelemetry,checkpoint,clearCheckpoint,setMapCollisionQuery,clearMapCollisionQueries,setMapTerrainSampler,clearMapTerrainSamplers,isRunning:()=>running});
}
