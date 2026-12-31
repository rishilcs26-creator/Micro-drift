// Isolated, time-sliced map-wide QA fleet. No agent shares the player's engine.
import {MacroDriftEngine} from './engine.js';
import {MAPS,buildTrackGeometry} from './maps.js';
import {nearestRouteRecoveryPose} from './routeRecovery.js';
import {createWorldDriveQaFleet} from './worldDriveQaFleet.js?v=build-567-agent-handling-telemetry-1';
import {createWorldDriveQaFleetCheckpointStore} from './worldDriveQaFleetCheckpointStore.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const wrap=angle=>Math.atan2(Math.sin(angle),Math.cos(angle));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const EVENT_STORAGE_KEY='macro-drift.qa-fleet-events.v1';
const MAX_EVENT_HISTORY=256;
const EVENT_TYPES=new Set(['collision','offroad-enter','offroad-exit','drift-enter','drift-exit','recovery','non-finite']);
const QA_AGENT_PROFILES=Object.freeze([
 Object.freeze({name:'line-follow',speedScale:1,lateralScale:0,probe:false,drift:false}),
 Object.freeze({name:'high-speed',speedScale:1.22,lateralScale:0,probe:false,drift:false}),
 Object.freeze({name:'drift-entry',speedScale:.92,lateralScale:.55,probe:true,drift:true}),
 Object.freeze({name:'off-road-probe',speedScale:.72,lateralScale:2.15,probe:true,drift:false}),
 Object.freeze({name:'road-shoulder',speedScale:.88,lateralScale:1.25,probe:true,drift:false}),
 Object.freeze({name:'slalom',speedScale:.82,lateralScale:.9,probe:true,drift:false,slalom:true})
]);

function buildMapContext(mapId){
 const map=MAPS[mapId];
 if(!map||!Array.isArray(map.route)||map.route.length<2)throw new RangeError('Unknown QA fleet map: '+mapId);
 const segments=[];let totalLength=0;
 for(let i=0;i<map.route.length;i++){
  const a=map.route[i],b=map.route[(i+1)%map.route.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  segments.push({a,b,start:totalLength,length});totalLength+=length;
 }
 if(!(totalLength>0))throw new RangeError('QA fleet map route has no length: '+mapId);
 const pointAt=distance=>{
  const d=((distance%totalLength)+totalLength)%totalLength;
  let segment=segments[segments.length-1];
  for(const candidate of segments)if(d<=candidate.start+candidate.length){segment=candidate;break;}
  const t=clamp((d-segment.start)/Math.max(.001,segment.length),0,1);
  return [segment.a[0]+(segment.b[0]-segment.a[0])*t,segment.a[1]+(segment.b[1]-segment.a[1])*t];
 };
 const geometry=buildTrackGeometry(map);
 return Object.freeze({map,route:map.route,segments,totalLength,pointAt,bounds:{colliders:geometry.colliders}});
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
function sanitizeQaEvent(event){
 if(!event||typeof event!=='object'||!Number.isSafeInteger(event.sequence)||event.sequence<1||!Number.isSafeInteger(event.tick)||event.tick<0||typeof event.mapId!=='string'||!event.mapId||!Number.isSafeInteger(event.agentIndex)||event.agentIndex<0||!EVENT_TYPES.has(event.type))return null;
 return Object.freeze({sequence:event.sequence,tick:event.tick,at:Math.max(0,finite(event.at)),mapId:event.mapId,agentIndex:event.agentIndex,type:event.type,behavior:typeof event.behavior==='string'?event.behavior:'',x:finite(event.x),z:finite(event.z),speed:finite(event.speed),damage:Math.max(0,finite(event.damage)),collisions:Math.max(0,Math.floor(finite(event.collisions))),deviation:Math.max(0,finite(event.deviation))});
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
 return {mapId,agentIndex,engine:null,restoredPose:null,progress:null,lastOdometer:0,lastCollisionCount:0,stuckFrames:0,recoveries:0,maxDeviation:0,maxSpeed:0,driftSteps:0,wasOffRoad:false,wasDrifting:false};
}
function restoreAgentState({mapId,agentIndex,checkpointState}){
 const state=initialAgentState({mapId,agentIndex});
 if(!checkpointState||typeof checkpointState!=='object')return state;
 state.progress=Number.isFinite(checkpointState.progress)&&checkpointState.progress>=0?checkpointState.progress:null;
 state.lastOdometer=Math.max(0,finite(checkpointState.lastOdometer));
 state.stuckFrames=Math.max(0,Math.floor(finite(checkpointState.stuckFrames)));
 state.recoveries=Math.max(0,Math.floor(finite(checkpointState.recoveries)));
 state.maxDeviation=Math.max(0,finite(checkpointState.maxDeviation));
 state.maxSpeed=Math.max(0,finite(checkpointState.maxSpeed));
 state.driftSteps=Math.max(0,Math.floor(finite(checkpointState.driftSteps)));
 state.wasOffRoad=checkpointState.wasOffRoad===true;state.wasDrifting=checkpointState.wasDrifting===true;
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
 return {progress:state.progress,lastOdometer:state.lastOdometer,stuckFrames:state.stuckFrames,recoveries:state.recoveries,maxDeviation:state.maxDeviation,maxSpeed:state.maxSpeed,driftSteps:state.driftSteps,wasOffRoad:state.wasOffRoad,wasDrifting:state.wasDrifting,pose:pose?{...pose}:null};
}

export function createWorldDriveQaFleetRuntime({
 mapIds=Object.keys(MAPS),agentsPerMap=200,maxStepsPerTick=8,maxMillisecondsPerTick=4,
 cellSize=250,dt=1/60,storage=null,checkpointIntervalTicks=600,
 isPlayerActive=()=>false,getStepBudget=null,scheduleIdle=defaultScheduleIdle,cancelIdle=defaultCancelIdle,
 engineFactory=()=>new MacroDriftEngine(),contextFactory=buildMapContext,onTick=()=>{},
 now=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now()
}={}){
 if(!Number.isFinite(dt)||dt<=0||dt>.1)throw new RangeError('QA fleet timestep must be positive and no greater than 0.1 seconds');
 if(!Number.isSafeInteger(checkpointIntervalTicks)||checkpointIntervalTicks<1)throw new RangeError('QA fleet checkpoint interval must be a positive integer');
 if(typeof isPlayerActive!=='function'||(getStepBudget!==null&&typeof getStepBudget!=='function')||typeof scheduleIdle!=='function'||typeof cancelIdle!=='function'||typeof engineFactory!=='function'||typeof contextFactory!=='function'||typeof onTick!=='function')throw new TypeError('QA fleet runtime callbacks must be functions');
 const contexts=new Map();
 const getContext=mapId=>{if(!contexts.has(mapId))contexts.set(mapId,contextFactory(mapId));return contexts.get(mapId);};
 let checkpointStore=null,checkpointData=null,loadPersistenceError=null,loadedPersistenceSource='none';
 if(storage){
  try{
   checkpointStore=createWorldDriveQaFleetCheckpointStore({storage,maxSerializedLength:4*1024*1024});
   const loaded=checkpointStore.loadResult();
   if(loaded){checkpointData=loaded.checkpoint;loadedPersistenceSource=loaded.source;}
  }catch(error){loadPersistenceError=String(error?.message||error);}
 }
 let eventHistory=[],eventSequence=0,eventPersistenceError=null,eventPersistenceSource='none';
 if(storage){
  try{
   const raw=storage.getItem(EVENT_STORAGE_KEY);
   if(raw){
    if(raw.length>512*1024)throw new RangeError('QA event history exceeds its storage limit');
    const saved=JSON.parse(raw);
    if(saved?.schemaVersion===1&&Array.isArray(saved.events)){
     eventHistory=saved.events.map(sanitizeQaEvent).filter(Boolean).slice(-MAX_EVENT_HISTORY);
     eventSequence=Math.max(0,Math.floor(finite(saved.sequence)),...eventHistory.map(event=>event.sequence));
     eventPersistenceSource='primary';
    }
   }
  }catch(error){eventPersistenceError=String(error?.message||error);}
 }
 const recordEvent=(type,meta={})=>{
  if(!EVENT_TYPES.has(type))return;
  const event=Object.freeze({sequence:++eventSequence,tick:Math.max(0,Math.floor(finite(meta.tick,tickCount))),at:Date.now(),mapId:String(meta.mapId||''),agentIndex:Math.max(0,Math.floor(finite(meta.agentIndex))),type,behavior:typeof meta.behavior==='string'?meta.behavior:'',x:finite(meta.x),z:finite(meta.z),speed:finite(meta.speed),damage:Math.max(0,finite(meta.damage)),collisions:Math.max(0,Math.floor(finite(meta.collisions))),deviation:Math.max(0,finite(meta.deviation))});
  eventHistory.push(event);if(eventHistory.length>MAX_EVENT_HISTORY)eventHistory.shift();
 };
 const createAgent=initialAgentState;
 const stepAgent=(state,{mapId,agentIndex,step,tick})=>{
  const context=getContext(mapId),{map,segments,totalLength,pointAt,bounds}=context;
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
  if(Number.isFinite(best.distance)&&best.distance<map.laneWidth+4)state.progress=Math.max(state.progress,Math.min(best.progress,predictedProgress+12));
  const lookahead=clamp(6.5+Math.abs(engine.speed)*.32,6.5,12.5),base=pointAt(state.progress+lookahead);
  const near=pointAt(state.progress+3),far=pointAt(state.progress+15),routeYaw=Math.atan2(far[0]-near[0],far[1]-near[1]);
  const profile=QA_AGENT_PROFILES[agentIndex%QA_AGENT_PROFILES.length];
  const phase=(step+agentIndex*37)%900,probeActive=profile.probe&&phase<360;
  const probeWave=probeActive?Math.sin(Math.PI*phase/360):0;
  const probeSign=agentIndex%2?1:-1;
  const lateralOffset=profile.lateralScale?probeSign*(map.laneWidth*profile.lateralScale+(profile.name==='off-road-probe'?10:2))*probeWave*(profile.slalom?Math.sin(phase/360*Math.PI*2):1):0;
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
  const sim=engine.step(dt,{throttle,steer,brake,handbrake,boost:false,surface:'rubber'},bounds);
  const collisions=Math.max(0,Math.floor(finite(engine.collisionCount))-beforeCollisions),damage=Math.max(0,finite(engine.damage)),previousRecoveries=state.recoveries;
  state.stuckFrames=Math.abs(sim.speed)<.22?state.stuckFrames+1:0;
  if(state.stuckFrames>180&&state.recoveries<3){
   const pose=nearestRouteRecoveryPose(map.route,sim.x,sim.z,4.5);
   if(pose){engine.reset({x:pose.x,z:pose.z,yaw:pose.yaw});state.progress+=2;state.lastOdometer=Math.max(0,finite(engine.distance));state.lastCollisionCount=Math.max(0,Math.floor(finite(engine.collisionCount)));state.recoveries++;state.stuckFrames=0;}
  }
  const deviation=distanceToRoute(sim.x,sim.z,segments),offRoad=deviation>map.laneWidth*.5,drifting=!!sim.drifting;
  state.maxDeviation=Math.max(state.maxDeviation,deviation);state.maxSpeed=Math.max(state.maxSpeed,Math.abs(sim.speed));if(drifting)state.driftSteps++;
  const sampleFinite=[sim.x,sim.z,sim.yaw,sim.speed,sim.rpm].every(Number.isFinite);
  const eventMeta={tick,mapId,agentIndex,behavior:profile.name,x:sim.x,z:sim.z,speed:sim.speed,damage,collisions,deviation};
  if(offRoad!==state.wasOffRoad)recordEvent(offRoad?'offroad-enter':'offroad-exit',eventMeta);
  if(drifting!==state.wasDrifting)recordEvent(drifting?'drift-enter':'drift-exit',eventMeta);
  if(collisions>0)recordEvent('collision',eventMeta);
  if(state.recoveries>previousRecoveries)recordEvent('recovery',eventMeta);
  if(!sampleFinite)recordEvent('non-finite',eventMeta);
  state.wasOffRoad=offRoad;state.wasDrifting=drifting;
  return {behavior:profile.name,x:sim.x,z:sim.z,yaw:sim.yaw,speed:sim.speed,rpm:sim.rpm,finite:sampleFinite,offRoad,collisions,drifting,damage,maxDeviation:state.maxDeviation,maxSpeed:state.maxSpeed,recoveries:state.recoveries,driftSteps:state.driftSteps,routeProgress:((state.progress%totalLength)+totalLength)%totalLength,routeLength:totalLength};
 };
 const fleet=createWorldDriveQaFleet({mapIds,agentsPerMap,maxStepsPerTick,maxMillisecondsPerTick,cellSize,now,checkpointData,createAgent,stepAgent,serializeAgentState,restoreAgentState});
 let running=false,pendingHandle=null,lastStep=null,lastStepBudget=0,tickCount=0,lastPersistenceError=loadPersistenceError,lastPersistenceSource=loadedPersistenceSource;
 function persistIfDue(){
  if(tickCount%checkpointIntervalTicks!==0)return;
  if(checkpointStore){
   try{checkpointStore.save(fleet.checkpoint());lastPersistenceError=null;lastPersistenceSource='primary';}
   catch(error){lastPersistenceError=String(error?.message||error);}
  }
  if(storage){
   try{
    const payload=JSON.stringify({schemaVersion:1,sequence:eventSequence,events:eventHistory});
    if(payload.length>512*1024)throw new RangeError('QA event history exceeds its storage limit');
    storage.setItem(EVENT_STORAGE_KEY,payload);eventPersistenceError=null;eventPersistenceSource='primary';
   }catch(error){eventPersistenceError=String(error?.message||error);}
  }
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
 function snapshot(){return Object.freeze({...fleet.snapshot(),running,lastStepBudget,persistence:{enabled:!!checkpointStore,source:lastPersistenceSource,error:lastPersistenceError},eventCount:eventHistory.length,recentEvents:Object.freeze(eventHistory.slice(-12)),eventPersistence:{enabled:!!storage,source:eventPersistenceSource,error:eventPersistenceError},lastStep});}
 function agentTelemetry(){return fleet.agentTelemetry();}
 function checkpoint(){return fleet.checkpoint();}
 function eventHistorySnapshot(){return Object.freeze(eventHistory.map(event=>Object.freeze({...event})));}
 function coverageByMap(){
  const saved=fleet.checkpoint();
  return Object.freeze(saved.mapIds.map(mapId=>{
   const cells=new Set();for(const agent of saved.agents)if(agent.mapId===mapId)for(const cell of agent.coverage)cells.add(cell);
   return Object.freeze({mapId,cells:Object.freeze([...cells])});
  }));
 }
 function exportTelemetry(){return JSON.stringify({snapshot:snapshot(),events:eventHistorySnapshot(),coverage:coverageByMap(),agents:agentTelemetry()},null,2);}
 function clearCheckpoint(){
  const checkpointResult=checkpointStore?.clear()??Object.freeze({cleared:false,key:null,backupKey:null});
  let eventsCleared=false;try{storage?.removeItem(EVENT_STORAGE_KEY);eventHistory=[];eventSequence=0;eventPersistenceError=null;eventPersistenceSource='none';eventsCleared=!!storage;}catch(error){eventPersistenceError=String(error?.message||error);}
  return Object.freeze({checkpoint:checkpointResult,eventsCleared});
 }
 return Object.freeze({start,stop,tickOnce,snapshot,agentTelemetry,checkpoint,eventHistory:eventHistorySnapshot,coverageByMap,exportTelemetry,clearCheckpoint,isRunning:()=>running});
}
