// Autonomous open-world test fleet. Each agent owns a private production physics engine;
// the fleet is time-sliced so 200 probes do not multiply the player's frame cost by 200.
import {MacroDriftEngine} from './engine.js';
import {sampleOpenWorldTraffic} from './openWorldTraffic.js';
import {createOpenWorldTrafficColliders} from './openWorldTrafficCollision.js';
import {sampleFleetAvoidance} from './openWorldFleetAvoidance.js?v=qa-fleet-obstacle-avoidance-1';
import {chooseFleetRecoveryWaypoint} from './openWorldFleetRecovery.js?v=qa-fleet-terrain-cost-1';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const round=v=>Number.isFinite(v)?Number(v.toFixed(3)):null;
const clockNow=()=>typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
// Dynamic broad phase: bucket predicted agent poses once per frame, then query
// only adjacent cells for each physics step instead of scanning all 200 agents.
export function buildAgentSpatialHash(entries,cellSize=30){
 if(!Number.isFinite(cellSize)||cellSize<=0)throw new RangeError('Agent spatial hash cell size must be positive');
 const buckets=new Map();
 for(const entry of entries||[]){
  if(!entry||!Number.isFinite(entry.x)||!Number.isFinite(entry.z))continue;
  const cx=Math.floor(entry.x/cellSize),cz=Math.floor(entry.z/cellSize),key=cx+','+cz;
  let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket=[]);bucket.push(entry);
 }
 return {cellSize,buckets};
}
export function queryAgentSpatialHash(index,x,z,{radius=30,excludeIndex=-1,maxResults=8}={}){
 if(!index?.buckets||![x,z,radius].every(Number.isFinite)||radius<0)return [];
 const {cellSize,buckets}=index,cx=Math.floor(x/cellSize),cz=Math.floor(z/cellSize),reach=Math.ceil(radius/cellSize),radiusSq=radius*radius,nearby=[];let candidatesChecked=0;
 for(let gx=cx-reach;gx<=cx+reach;gx++)for(let gz=cz-reach;gz<=cz+reach;gz++){
  const bucket=buckets.get(gx+','+gz);if(!bucket)continue;
  for(const entry of bucket){
   candidatesChecked++;
   if(entry.index===excludeIndex)continue;
   const dx=entry.x-x,dz=entry.z-z,distanceSq=dx*dx+dz*dz;if(distanceSq>radiusSq)continue;
   let insert=nearby.length;while(insert>0&&nearby[insert-1].distanceSq>distanceSq)insert--;
   nearby.splice(insert,0,{...entry,distanceSq});if(nearby.length>maxResults)nearby.pop();
  }
 }
 nearby.candidatesChecked=candidatesChecked;
 return nearby;
}

const finiteState=s=>[s.x,s.z,s.yaw,s.speed,s.rpm,s.slipAngle,s.damage,s.collisionCount].every(Number.isFinite);
export function sampleFleetProgressStall({windowSeconds=5,intentSeconds=0,distance=0,stalledSeconds=0,minIntentSeconds=3.5,minProgressMeters=1.25,stuckAfterSeconds=10}={}){
 if(![windowSeconds,intentSeconds,distance,stalledSeconds,minIntentSeconds,minProgressMeters,stuckAfterSeconds].every(Number.isFinite)||windowSeconds<0||intentSeconds<0||distance<0||stalledSeconds<0||minIntentSeconds<0||minProgressMeters<0||stuckAfterSeconds<=0)throw new RangeError('Fleet progress-stall settings are invalid');
 const stalled=intentSeconds>=minIntentSeconds&&distance<minProgressMeters,next=stalled?stalledSeconds+windowSeconds:0;
 return Object.freeze({stalled,stalledSeconds:round(next),triggered:stalled&&next>=stuckAfterSeconds});
}


function laneDeviation(x,z,vehicle){
 let best=Infinity;
 for(const segment of vehicle.path||[]){
  const fx=Math.sin(segment.yaw),fz=Math.cos(segment.yaw);
  const ox=Math.cos(segment.yaw)*vehicle.laneOffset,oz=-Math.sin(segment.yaw)*vehicle.laneOffset;
  const ax=segment.x+ox,az=segment.z+oz,bx=ax+fx*segment.length,bz=az+fz*segment.length;
  const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz;
  const t=l2?clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1):0;
  best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t));
 }
 return best;
}
function createStaticColliderIndex(source,cellSize=96){
 const buckets=new Map(),oversizedSegments=[],oversizedCircles=[];
 const segments=source?.segments||[],circles=source?.circles||[];
 const insert=(item,type,minX,maxX,minZ,maxZ)=>{
  if(![minX,maxX,minZ,maxZ].every(Number.isFinite))return;
  const x0=Math.floor(minX/cellSize),x1=Math.floor(maxX/cellSize),z0=Math.floor(minZ/cellSize),z1=Math.floor(maxZ/cellSize);
  if((x1-x0+1)*(z1-z0+1)>64){(type==='segment'?oversizedSegments:oversizedCircles).push(item);return;}
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const key=x+','+z;let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket={segments:[],circles:[]});
   bucket[type==='segment'?'segments':'circles'].push(item);
  }
 };
 for(const segment of segments)insert(segment,'segment',Math.min(segment.x1,segment.x2)-(segment.radius||0),Math.max(segment.x1,segment.x2)+(segment.radius||0),Math.min(segment.z1,segment.z2)-(segment.radius||0),Math.max(segment.z1,segment.z2)+(segment.radius||0));
 for(const circle of circles)insert(circle,'circle',circle.x-(circle.radius||0),circle.x+(circle.radius||0),circle.z-(circle.radius||0),circle.z+(circle.radius||0));
 return {cellSize,buckets,oversizedSegments,oversizedCircles};
}
function nearbyStaticColliders(x,z,index,range=32){
 if(!index?.buckets)return {segments:[],circles:[]};
 const {cellSize,buckets}=index,x0=Math.floor((x-range)/cellSize),x1=Math.floor((x+range)/cellSize),z0=Math.floor((z-range)/cellSize),z1=Math.floor((z+range)/cellSize);
 const segments=new Set(index.oversizedSegments),circles=new Set(index.oversizedCircles);
 for(let cx=x0;cx<=x1;cx++)for(let cz=z0;cz<=z1;cz++){
  const bucket=buckets.get(cx+','+cz);if(!bucket)continue;
  for(const item of bucket.segments)segments.add(item);
  for(const item of bucket.circles)circles.add(item);
 }
 return {
  segments:[...segments].filter(w=>Math.max(w.x1,w.x2)+(w.radius||0)>=x-range&&Math.min(w.x1,w.x2)-(w.radius||0)<=x+range&&Math.max(w.z1,w.z2)+(w.radius||0)>=z-range&&Math.min(w.z1,w.z2)-(w.radius||0)<=z+range),
  circles:[...circles].filter(o=>Math.hypot(o.x-x,o.z-z)<=range+(o.radius||0))
 };
}
function vehicleSample(agent){
 const s=agent.latest||agent.engine.snapshot(),prediction=clamp(agent.accumulator,0,.22),x=s.x+s.vx*prediction,z=s.z+s.vz*prediction,yaw=wrap(s.yaw+(agent.yawRate||0)*prediction);
 return {
  x,z,yaw,height:.72,speed:Math.abs(s.speed),speedLimit:agent.plan.speed,
  cornerDemand:agent.plan.cornerDemand||0,paint:agent.plan.paint,bodyStyle:agent.plan.bodyStyle||0,
  brake:s.brake>.08,brakeIntensity:clamp(s.brake||0,0,1),
  brakeLightIntensity:.45+clamp(s.brake||0,0,1)*1.55,
  turnSignal:false,signalSide:agent.plan.signalSide||1,
  wheelRotation:s.distance/.36,distance:s.distance,
  collisionCount:s.collisionCount,impactSpeed:s.impactSpeed,lastImpact:s.lastImpact,
  damage:s.damage,slipAngle:s.slipAngle,lateralSpeed:s.lateralSpeed,
  wheelSlipRatio:s.wheelSlipRatio,surface:s.surface,throttle:s.throttle,steer:s.steer,
  routeDeviation:laneDeviation(x,z,agent.plan),coverage:true,cellId:agent.plan.cellId
 };
}

export function createOpenWorldTestFleet(plan=[],{
 mapId='unknown',maxAgents=200,batchSize=12,initialBatchSize=Math.min(8,batchSize),frameBudgetMs=4.5,clock=clockNow,phaseClock=clockNow,targetFrameMs=16.7,sampleInterval=1,sampleCapacity=480,
 offRouteThreshold=18,stuckThreshold=3,halfExtent=5000,gridColumns=14,gridRows=14
}={}){
 if(!Array.isArray(plan))throw new TypeError('Test fleet plan must be an array');
 if(!Number.isInteger(maxAgents)||maxAgents<0||maxAgents>200)throw new RangeError('Test fleet agent limit must be between 0 and 200');
 if(!Number.isInteger(batchSize)||batchSize<1||batchSize>40||!Number.isInteger(initialBatchSize)||initialBatchSize<1||initialBatchSize>batchSize||!Number.isFinite(frameBudgetMs)||frameBudgetMs<1||frameBudgetMs>20||typeof clock!=='function'||typeof phaseClock!=='function'||!Number.isFinite(targetFrameMs)||targetFrameMs<8||targetFrameMs>60)throw new RangeError('Test fleet batch or frame budget is invalid');
 if(!Number.isFinite(sampleInterval)||sampleInterval<=0||!Number.isInteger(sampleCapacity)||sampleCapacity<1)throw new RangeError('Test fleet telemetry settings are invalid');
 if(!Number.isFinite(halfExtent)||halfExtent<=100||!Number.isInteger(gridColumns)||gridColumns<1||!Number.isInteger(gridRows)||gridRows<1)throw new RangeError('Test fleet coverage grid is invalid');
 const agents=plan.slice(0,maxAgents).filter(v=>v&&Array.isArray(v.path)&&v.path.length&&Number.isFinite(v.length)&&v.length>0).map((vehicle,index)=>{
  const engine=new MacroDriftEngine(),start=sampleOpenWorldTraffic([vehicle],0)[0];
  engine.reset({x:start.x,z:start.z,yaw:start.yaw});
  return {id:vehicle.id||'test-'+index,plan:vehicle,engine,latest:engine.snapshot(),elapsed:0,accumulator:0,yawRate:0,stuckFor:0,offRouteFor:0,recoveryStage:0,recoveryElapsed:0,recoveryAttempts:0,recoveryStartX:start.x,recoveryStartZ:start.z,recoveryTarget:null,recoveryFailures:0,unreachable:false,sampleClock:0,lastImpact:0,progressWindowElapsed:0,progressWindowIntentSeconds:0,progressWindowStartX:start.x,progressWindowStartZ:start.z,progressStallSeconds:0,lastProgressMeters:0,collisionEvents:0,impactEvents:0,stuckEvents:0,offRouteEvents:0,engineErrors:0,boundaryEvents:0,recoveryEvents:0,recoverySuccesses:0,avoidanceEvents:0,lastAvoidanceAt:-1e9,maxDeviation:0,maxSlip:0,maxSpeed:0,speedTotal:0,speedSamples:0,finite:true,events:[]};
 });
 const samples=[],events=[],surfaceStats=new Map(),visitedCells=new Set(),coverageVisitCounts=new Uint32Array(gridColumns*gridRows),coverageFirstVisitSeconds=Array(gridColumns*gridRows).fill(null),coverageLastVisitSeconds=Array(gridColumns*gridRows).fill(null);
 let elapsed=0,cursor=0,totalSamples=0,collisionEvents=0,impactEvents=0,stuckEvents=0,progressStallEvents=0,offRouteEvents=0,avoidanceEvents=0,nonFiniteFrames=0,engineErrors=0,boundaryEvents=0,recoveryEvents=0,recoveryFailureEvents=0,recoverySuccessEvents=0,processedSteps=0,staticBroadphaseCandidates=0,dynamicBroadphaseCandidates=0,staticColliderSource=null,staticColliderIndex=null,lastFrameUpdateMs=0,totalFrameUpdateMs=0,maxFrameUpdateMs=0,estimatedAgentStepMs=0,frameCount=0,lastFrameAgentSteps=0,lastFrameTimeMs=0,adaptiveBatchSize=Math.min(batchSize,initialBatchSize),lastRequestedBatch=0,phaseFrameCount=0;
 const phaseStats={scheduler:{lastMs:0,totalMs:0,maxMs:0},physics:{lastMs:0,totalMs:0,maxMs:0},vehicleSnapshot:{lastMs:0,totalMs:0,maxMs:0}};
 const recordPhase=(name,value)=>{const stat=phaseStats[name],ms=Number.isFinite(value)?Math.max(0,value):0;stat.lastMs=round(ms);stat.totalMs+=ms;stat.maxMs=Math.max(stat.maxMs,ms);};
 const pushEvent=(agent,type,detail={})=>{
  const event={time:round(elapsed),mapId,vehicleId:agent.id,type,...detail};
  events.push(event);agent.events.push(event);
  if(events.length>500)events.shift();if(agent.events.length>24)agent.events.shift();
  if(type==='collision')collisionEvents+=detail.count||1;
  if(type==='impact')impactEvents++;
  if(type==='stuck'){stuckEvents++;if(detail.detector==='route-progress')progressStallEvents++;}
  if(type==='off-route')offRouteEvents++;
  if(type==='avoidance')avoidanceEvents++;
  if(type==='engine-error')engineErrors++;
  if(type==='boundary-exit')boundaryEvents++;
  if(type==='recovery'||type==='recovery-start'||type==='recovery-reverse'||type==='recovery-replan'){recoveryEvents++;agent.recoveryEvents++;}
  if(type==='recovery'&&detail.result==='rejoined-route'){recoverySuccessEvents++;agent.recoverySuccesses++;}
  if(type==='recovery-failed')recoveryFailureEvents++;
 };
 const updateCoverage=(x,z)=>{
  if(x< -halfExtent||x>halfExtent||z< -halfExtent||z>halfExtent)return null;
  const cellX=clamp(Math.floor((x+halfExtent)/(2*halfExtent)*gridColumns),0,gridColumns-1);
  const cellZ=clamp(Math.floor((z+halfExtent)/(2*halfExtent)*gridRows),0,gridRows-1);
  const cellId=cellZ*gridColumns+cellX;if(coverageVisitCounts[cellId]===0)coverageFirstVisitSeconds[cellId]=round(elapsed);coverageVisitCounts[cellId]++;coverageLastVisitSeconds[cellId]=round(elapsed);visitedCells.add(cellId);return cellId;
 };
 return {
  mapId,agents,
  step(dt,{bounds=null,surfaceAt=null,terrainHeightAt=null,frameTimeMs=null,returnVehicles=true}={}){
   const frameStartedAt=clock(),schedulerStartedAt=phaseClock(),frame=clamp(Number.isFinite(dt)?dt:0,0,.05);if(frame<=0||!agents.length)return returnVehicles?this.getVehicles():undefined;
   elapsed+=frame;lastFrameTimeMs=Number.isFinite(frameTimeMs)?Math.max(0,frameTimeMs):frame*1000;
   if(bounds?.colliders!==staticColliderSource){staticColliderSource=bounds?.colliders||null;staticColliderIndex=createStaticColliderIndex(staticColliderSource);}
   for(const agent of agents)agent.accumulator=Math.min(.25,agent.accumulator+frame);
   // Keep every agent's physics clock close to wall time. The engine clamps one
   // call to 100 ms, so increase the time-slice batch when frame time rises.
   const predictedEntries=agents.map((otherAgent,index)=>{const state=otherAgent.latest,prediction=clamp(otherAgent.accumulator,0,.22),x=state.x+state.vx*prediction,z=state.z+state.vz*prediction,sample={x,z,yaw:wrap(state.yaw+(otherAgent.yawRate||0)*prediction),vx:state.vx,vz:state.vz};return {index,x,z,sample};});
   const dynamicAgentIndex=buildAgentSpatialHash(predictedEntries,30);
   const requiredBatch=Math.ceil(agents.length*frame/.095);lastRequestedBatch=requiredBatch;
   const count=Math.min(agents.length,Math.max(1,Math.min(adaptiveBatchSize,requiredBatch)));let framePhysicsSteps=0;
   const schedulerMs=phaseClock()-schedulerStartedAt,physicsStartedAt=phaseClock();
   for(let n=0;n<count;n++){
    const activeIndex=cursor,agent=agents[activeIndex];cursor=(cursor+1)%agents.length;
    const stepDt=Math.min(agent.accumulator,.1);if(stepDt<.004)continue;
    framePhysicsSteps++;agent.accumulator-=stepDt;agent.elapsed+=stepDt;
    const engine=agent.engine,current=agent.latest;
    const lookahead=clamp(.7+Math.abs(current.speed)*.04,.8,1.35);
    const routeTarget=sampleOpenWorldTraffic([agent.plan],agent.elapsed+lookahead)[0];
    agent.recoveryElapsed+=agent.recoveryStage?stepDt:0;
    if(agent.recoveryStage===1){
     const reverseProgress=Math.hypot(engine.x-agent.recoveryStartX,engine.z-agent.recoveryStartZ);
     if(reverseProgress>=2.5){
      agent.recoveryElapsed=0;
      pushEvent(agent,'recovery-reverse',{progress:round(reverseProgress),x:round(engine.x),z:round(engine.z)});
      const waypoint=chooseFleetRecoveryWaypoint({x:engine.x,z:engine.z,plan:agent.plan,colliders:nearbyStaticColliders(engine.x,engine.z,staticColliderIndex,70),attempt:agent.recoveryAttempts,terrainHeightAt,surfaceAt});
      if(waypoint){
       agent.recoveryStage=2;agent.recoveryTarget=waypoint;agent.unreachable=false;
       pushEvent(agent,'recovery-replan',{x:round(engine.x),z:round(engine.z),targetX:round(waypoint.x),targetZ:round(waypoint.z),terrainGrade:waypoint.terrainGrade,terrainClimb:waypoint.terrainClimb,surfacePenalty:waypoint.surfacePenalty,attempt:agent.recoveryAttempts});
      }else{
       agent.recoveryAttempts++;agent.recoveryFailures++;agent.recoveryStartX=engine.x;agent.recoveryStartZ=engine.z;
       agent.recoveryStage=agent.recoveryAttempts>=3?3:1;
       pushEvent(agent,'recovery-failed',{attempt:agent.recoveryAttempts,reason:'no-clear-local-waypoint-after-reverse',x:round(engine.x),z:round(engine.z)});
       if(agent.recoveryStage===3){agent.unreachable=true;pushEvent(agent,'unreachable',{attempts:agent.recoveryAttempts,x:round(engine.x),z:round(engine.z)});}
      }
     }
     else if(agent.recoveryElapsed>=1.6){
      const waypoint=chooseFleetRecoveryWaypoint({x:engine.x,z:engine.z,plan:agent.plan,colliders:nearbyStaticColliders(engine.x,engine.z,staticColliderIndex,70),attempt:agent.recoveryAttempts,terrainHeightAt,surfaceAt});
      if(waypoint){agent.recoveryStage=2;agent.recoveryElapsed=0;agent.recoveryTarget=waypoint;pushEvent(agent,'recovery-replan',{x:round(engine.x),z:round(engine.z),targetX:round(waypoint.x),targetZ:round(waypoint.z),terrainGrade:waypoint.terrainGrade,terrainClimb:waypoint.terrainClimb,surfacePenalty:waypoint.surfacePenalty,attempt:agent.recoveryAttempts});}
      else{agent.recoveryAttempts++;agent.recoveryFailures++;agent.recoveryStage=agent.recoveryAttempts>=3?3:1;agent.recoveryElapsed=0;agent.recoveryStartX=engine.x;agent.recoveryStartZ=engine.z;pushEvent(agent,'recovery-failed',{attempt:agent.recoveryAttempts,reason:'no-clear-local-waypoint',x:round(engine.x),z:round(engine.z)});if(agent.recoveryStage===3){agent.unreachable=true;pushEvent(agent,'unreachable',{attempts:agent.recoveryAttempts,x:round(engine.x),z:round(engine.z)});}}
     }
    }else if(agent.recoveryStage===2){
     const targetDistance=Math.hypot(engine.x-agent.recoveryTarget.x,engine.z-agent.recoveryTarget.z);
     if(targetDistance<4){agent.recoveryStage=0;agent.recoveryElapsed=0;agent.recoveryAttempts=0;agent.recoveryTarget=null;agent.unreachable=false;pushEvent(agent,'recovery',{result:'rejoined-route',x:round(engine.x),z:round(engine.z)});}
     else if(agent.recoveryElapsed>=6){
      agent.recoveryAttempts++;agent.recoveryFailures++;const waypoint=agent.recoveryAttempts<3?chooseFleetRecoveryWaypoint({x:engine.x,z:engine.z,plan:agent.plan,colliders:nearbyStaticColliders(engine.x,engine.z,staticColliderIndex,70),attempt:agent.recoveryAttempts,terrainHeightAt,surfaceAt}):null;
      agent.recoveryElapsed=0;
      if(waypoint){agent.recoveryTarget=waypoint;pushEvent(agent,'recovery-replan',{x:round(engine.x),z:round(engine.z),targetX:round(waypoint.x),targetZ:round(waypoint.z),attempt:agent.recoveryAttempts});}
      else{agent.recoveryStage=3;agent.unreachable=true;pushEvent(agent,'recovery-failed',{attempt:agent.recoveryAttempts,reason:'rejoin-timeout',x:round(engine.x),z:round(engine.z)});pushEvent(agent,'unreachable',{attempts:agent.recoveryAttempts,x:round(engine.x),z:round(engine.z)});}
     }
    }else if(agent.recoveryStage===3&&agent.recoveryElapsed>=12){
     agent.recoveryElapsed=0;const waypoint=chooseFleetRecoveryWaypoint({x:engine.x,z:engine.z,plan:agent.plan,colliders:nearbyStaticColliders(engine.x,engine.z,staticColliderIndex,70),attempt:agent.recoveryAttempts,terrainHeightAt,surfaceAt});
     if(waypoint){agent.recoveryStage=2;agent.unreachable=false;agent.recoveryTarget=waypoint;pushEvent(agent,'recovery-replan',{x:round(engine.x),z:round(engine.z),targetX:round(waypoint.x),targetZ:round(waypoint.z),attempt:agent.recoveryAttempts});}
    }
    const target=agent.recoveryStage===2?agent.recoveryTarget:routeTarget;
    const targetYaw=agent.recoveryStage===2?Math.atan2(target.x-engine.x,target.z-engine.z):target.yaw;
    const headingError=wrap(targetYaw-engine.yaw);
    const speedTarget=agent.recoveryStage===3?0:agent.recoveryStage===1?3.5:agent.recoveryStage===2?5.5:clamp(agent.plan.speed*(Math.abs(headingError)>.75?.72:1),4.5,12.5);
    const speedError=speedTarget-Math.abs(engine.speed);
    let throttle=speedError>.35?clamp(.2+speedError*.27,.2,.86):0;
    let brake=speedError<-.7?clamp((-speedError-.7)*.26,0,.65):0;
    let desiredSteer=agent.recoveryStage===1?0:clamp(-headingError/Math.max(.1,engine.config.maxSteerAngle)*1.12,-1,1);
    const reversing=agent.recoveryStage===1;
    if(agent.recoveryStage===3){throttle=0;brake=1;}
    const nearby=queryAgentSpatialHash(dynamicAgentIndex,engine.x,engine.z,{radius:30,excludeIndex:activeIndex,maxResults:8});
    dynamicBroadphaseCandidates+=nearby.candidatesChecked||0;
    const neighbours=nearby.map(item=>item.sample);
    // QA probes collide with one another and the world, never the player vehicle.
    const dynamic=createOpenWorldTrafficColliders(neighbours,{maxVehicles:Math.min(16,neighbours.length)});
    const staticColliders=nearbyStaticColliders(engine.x,engine.z,staticColliderIndex);staticBroadphaseCandidates+=staticColliders.segments.length+staticColliders.circles.length;
    const avoidance=sampleFleetAvoidance({x:engine.x,z:engine.z,yaw:engine.yaw,speed:reversing?-Math.max(2,Math.abs(engine.speed)):engine.speed,desiredSteer,currentSteer:engine.steer,maxSteerAngle:engine.config.maxSteerAngle,wheelbase:engine.config.wheelbase,staticColliders,neighbors:neighbours});
    const steer=avoidance.steer,effectiveThrottle=throttle*(avoidance.speedScale??1),effectiveBrake=Math.max(brake,(1-(avoidance.speedScale??1))*.55);
    if(avoidance.active&&agent.elapsed-agent.lastAvoidanceAt>=.75){agent.avoidanceEvents++;agent.lastAvoidanceAt=agent.elapsed;pushEvent(agent,'avoidance',{requestedSteer:round(desiredSteer),selectedSteer:round(steer),risk:avoidance.risk,requestedRisk:avoidance.requestedRisk??avoidance.risk,selectedRisk:avoidance.selectedRisk??avoidance.risk,speedScale:round(avoidance.speedScale??1),x:round(engine.x),z:round(engine.z)});}
    const physicsBounds=bounds?{...bounds,colliders:{
     segments:[...staticColliders.segments,...dynamic.segments],
     circles:[...staticColliders.circles,...dynamic.circles]
    }}:{colliders:dynamic};
    try{
     const previousCollisions=engine.collisionCount;
     const sim=engine.step(stepDt,{
      throttle:effectiveThrottle,brake:effectiveBrake,steer,handbrake:false,boost:false,reverse:reversing,
      surface:typeof surfaceAt==='function'?surfaceAt(engine.x,engine.z):'grass',
      surfaceAt:typeof surfaceAt==='function'?surfaceAt:null,
      terrainHeightAt:typeof terrainHeightAt==='function'?terrainHeightAt:null
     },physicsBounds);
     agent.yawRate=wrap(sim.yaw-agent.latest.yaw)/Math.max(.001,stepDt);agent.latest=sim;processedSteps++;
     const collisions=Math.max(0,sim.collisionCount-previousCollisions);
     if(collisions){agent.collisionEvents+=collisions;pushEvent(agent,'collision',{count:collisions,impactSpeed:round(sim.impactSpeed),x:round(sim.x),z:round(sim.z),surface:sim.surface});}
     const impact=Number(sim.lastImpact)||0,impactEvent=impact>2.2&&impact>agent.lastImpact+.15;
     if(impactEvent){agent.impactEvents++;pushEvent(agent,'impact',{energy:round(impact),speed:round(sim.speed),x:round(sim.x),z:round(sim.z)});}
     const surfaceKey=typeof sim.surface==='string'&&sim.surface.trim()?sim.surface.trim().slice(0,32):'unknown';
     let surfaceStat=surfaceStats.get(surfaceKey);if(!surfaceStat){surfaceStat={samples:0,speedTotal:0,slipTotal:0,maxSlipAngle:0,wheelSlipTotal:0,maxWheelSlipRatio:0,collisionEvents:0,impactEvents:0,damageTotal:0,maxDamage:0};surfaceStats.set(surfaceKey,surfaceStat);}
     const slipAbs=Math.abs(sim.slipAngle||0)*180/Math.PI,wheelSlipAbs=Math.abs(sim.wheelSlipRatio||0),damageValue=Math.max(0,sim.damage||0);
     surfaceStat.samples++;surfaceStat.speedTotal+=Math.abs(sim.speed||0);surfaceStat.slipTotal+=slipAbs;surfaceStat.maxSlipAngle=Math.max(surfaceStat.maxSlipAngle,slipAbs);surfaceStat.wheelSlipTotal+=wheelSlipAbs;surfaceStat.maxWheelSlipRatio=Math.max(surfaceStat.maxWheelSlipRatio,wheelSlipAbs);surfaceStat.collisionEvents+=collisions;if(impactEvent)surfaceStat.impactEvents++;surfaceStat.damageTotal+=damageValue;surfaceStat.maxDamage=Math.max(surfaceStat.maxDamage,damageValue);
     agent.lastImpact=impact;
     const deviation=laneDeviation(sim.x,sim.z,agent.plan);
     agent.maxDeviation=Math.max(agent.maxDeviation,deviation);agent.maxSlip=Math.max(agent.maxSlip,Math.abs(sim.slipAngle||0));agent.maxSpeed=Math.max(agent.maxSpeed,Math.abs(sim.speed));
     agent.speedTotal+=Math.abs(sim.speed);agent.speedSamples++;
     agent.finite=agent.finite&&finiteState(sim);
     if(!agent.finite){nonFiniteFrames++;pushEvent(agent,'non-finite',{x:round(sim.x),z:round(sim.z),speed:round(sim.speed)});}
     agent.progressWindowElapsed+=stepDt;if(effectiveBrake<.9&&(Math.abs(throttle)>.08||agent.plan.speed>2))agent.progressWindowIntentSeconds+=stepDt;
     let progressStallTriggered=false;if(agent.progressWindowElapsed>=5){const progressDistance=Math.hypot(sim.x-agent.progressWindowStartX,sim.z-agent.progressWindowStartZ),progress=sampleFleetProgressStall({windowSeconds:agent.progressWindowElapsed,intentSeconds:agent.progressWindowIntentSeconds,distance:progressDistance,stalledSeconds:agent.progressStallSeconds});agent.progressStallSeconds=progress.stalledSeconds;agent.lastProgressMeters=round(progressDistance);progressStallTriggered=progress.triggered;agent.progressWindowElapsed=0;agent.progressWindowIntentSeconds=0;agent.progressWindowStartX=sim.x;agent.progressWindowStartZ=sim.z;}
     if(Math.abs(sim.speed)<.38&&effectiveThrottle>.2)agent.stuckFor+=stepDt;else agent.stuckFor=0;
     if((agent.stuckFor>=stuckThreshold||progressStallTriggered)&&agent.recoveryStage===0){
      const detector=progressStallTriggered?'route-progress':'low-speed-throttle',stuckDuration=Math.max(agent.stuckFor,agent.progressStallSeconds);agent.stuckEvents++;agent.recoveryAttempts=0;agent.recoveryStage=1;agent.recoveryElapsed=0;agent.recoveryStartX=sim.x;agent.recoveryStartZ=sim.z;agent.recoveryTarget=null;agent.unreachable=false;agent.stuckFor=0;agent.progressStallSeconds=0;agent.progressWindowElapsed=0;agent.progressWindowIntentSeconds=0;
      pushEvent(agent,'stuck',{duration:round(stuckDuration),detector,displacement:agent.lastProgressMeters,x:round(sim.x),z:round(sim.z),surface:sim.surface});
      pushEvent(agent,'recovery-start',{method:'reverse-then-local-rejoin',x:round(sim.x),z:round(sim.z)});
     }
     if(deviation>offRouteThreshold)agent.offRouteFor+=stepDt;else agent.offRouteFor=0;
     if(agent.offRouteFor>=1.5){agent.offRouteEvents++;pushEvent(agent,'off-route',{deviation:round(deviation),x:round(sim.x),z:round(sim.z),surface:sim.surface});agent.offRouteFor=0;}
     const coverageCellId=updateCoverage(sim.x,sim.z);if(coverageCellId===null){agent.boundaryEvents++;pushEvent(agent,'boundary-exit',{x:round(sim.x),z:round(sim.z)});}
     agent.sampleClock+=stepDt;
     if(agent.sampleClock>=sampleInterval){
      agent.sampleClock%=sampleInterval;totalSamples++;
      const s=vehicleSample(agent);
      samples.push({time:round(elapsed),mapId,vehicleId:agent.id,x:round(s.x),z:round(s.z),yaw:round(s.yaw),speed:round(s.speed),throttle:round(s.throttle),brake:round(s.brakeIntensity),steer:round(s.steer),slipAngle:round(s.slipAngle),wheelSlipRatio:round(s.wheelSlipRatio),surface:s.surface,routeDeviation:round(deviation),collisionCount:s.collisionCount,impactSpeed:round(s.impactSpeed),damage:round(s.damage),finite:agent.finite,routeCellId:s.cellId,coverageCellId});
      if(samples.length>sampleCapacity)samples.shift();
     }
    }catch(error){
     agent.engineErrors++;agent.finite=false;pushEvent(agent,'engine-error',{message:String(error?.message||error).slice(0,180),x:round(engine.x),z:round(engine.z)});
     const spawn=sampleOpenWorldTraffic([agent.plan],0)[0];agent.engine.reset({x:spawn.x,z:spawn.z,yaw:spawn.yaw});agent.latest=agent.engine.snapshot();agent.accumulator=0;agent.yawRate=0;agent.stuckFor=0;agent.offRouteFor=0;agent.progressWindowElapsed=0;agent.progressWindowIntentSeconds=0;agent.progressWindowStartX=spawn.x;agent.progressWindowStartZ=spawn.z;agent.progressStallSeconds=0;agent.lastProgressMeters=0;
    }
   }
   const physicsMs=phaseClock()-physicsStartedAt;recordPhase('scheduler',schedulerMs);recordPhase('physics',physicsMs);phaseFrameCount++;
   lastFrameAgentSteps=framePhysicsSteps;
   lastFrameUpdateMs=Math.max(0,clock()-frameStartedAt);totalFrameUpdateMs+=lastFrameUpdateMs;maxFrameUpdateMs=Math.max(maxFrameUpdateMs,lastFrameUpdateMs);frameCount++;
   // Estimate the marginal cost of one production-physics probe. A hard minimum
   // of two agents made the 2.5 ms mobile budget impossible to respect after a
   // spike; allow a single probe and expose when even that cannot fit.
   const observedStepMs=lastFrameUpdateMs/Math.max(1,framePhysicsSteps);
   if(Number.isFinite(observedStepMs)&&observedStepMs>0)estimatedAgentStepMs=estimatedAgentStepMs===0?observedStepMs:estimatedAgentStepMs*.65+observedStepMs*.35;
   const budgetBatch=Math.max(1,Math.min(batchSize,Math.floor(frameBudgetMs/Math.max(.05,estimatedAgentStepMs))));
   if(lastFrameUpdateMs>frameBudgetMs||lastFrameTimeMs>targetFrameMs*1.15)adaptiveBatchSize=Math.max(1,Math.min(Math.floor(adaptiveBatchSize*.75),budgetBatch));
   else if(lastFrameUpdateMs<frameBudgetMs*.45&&lastFrameTimeMs<targetFrameMs*.85)adaptiveBatchSize=Math.min(batchSize,adaptiveBatchSize+1,budgetBatch);
   if(!returnVehicles)return undefined;
   const snapshotStartedAt=phaseClock(),vehicles=this.getVehicles();recordPhase('vehicleSnapshot',phaseClock()-snapshotStartedAt);return vehicles;
  },
  getVehicles(){return agents.map(vehicleSample);},
  getReport(){
   const speedSamples=agents.reduce((sum,a)=>sum+a.speedSamples,0),speedTotal=agents.reduce((sum,a)=>sum+a.speedTotal,0),totalCells=gridColumns*gridRows;
   return {mapId,agentCount:agents.length,elapsedSeconds:round(elapsed),processedPhysicsSteps:processedSteps,staticBroadphaseCandidates,dynamicBroadphaseCandidates,sampleCount:samples.length,totalSamples,performance:{lastFrameUpdateMs:round(lastFrameUpdateMs),meanFrameUpdateMs:round(frameCount?totalFrameUpdateMs/frameCount:0),maxFrameUpdateMs:round(maxFrameUpdateMs),lastFrameTimeMs:round(lastFrameTimeMs),targetFrameMs,budgetMs:frameBudgetMs,lastFrameAgentSteps,estimatedAgentStepMs:round(estimatedAgentStepMs),singleStepOverBudget:lastFrameAgentSteps===1&&lastFrameUpdateMs>frameBudgetMs,batchBudget:adaptiveBatchSize,maxBatchSize:batchSize,requestedBatch:lastRequestedBatch,frameBudgetMs,staticCandidatesPerPhysicsStep:round(processedSteps?staticBroadphaseCandidates/processedSteps:0),phaseTimings:Object.fromEntries(Object.entries(phaseStats).map(([name,stat])=>[name,{lastMs:stat.lastMs,meanMs:round(phaseFrameCount?stat.totalMs/phaseFrameCount:0),maxMs:round(stat.maxMs)}]))},
    coverage:{visitedCells:visitedCells.size,totalCells,remainingCells:Math.max(0,totalCells-visitedCells.size),percent:round(visitedCells.size/totalCells*100),gridColumns,gridRows,halfExtent,visitedCellIds:[...visitedCells].sort((a,b)=>a-b),visitCounts:Array.from(coverageVisitCounts),firstVisitSeconds:coverageFirstVisitSeconds.slice(),lastVisitSeconds:coverageLastVisitSeconds.slice()},
    collisionEvents,impactEvents,stuckEvents,progressStallEvents,offRouteEvents,avoidanceEvents,recoveryEvents,recoverySuccessEvents,recoveryFailureEvents,unreachableAgents:agents.filter(a=>a.unreachable).length,nonFiniteFrames,engineErrors,boundaryEvents,
    meanSpeed:speedSamples?round(speedTotal/speedSamples):0,units:{slipAngle:'radians',maxSlipAngle:'radians',maxSlipAngleDegrees:'degrees',surfaceStats:{meanSlipAngle:'radians',maxSlipAngle:'radians',meanSlipAngleDegrees:'degrees',maxSlipAngleDegrees:'degrees'}},surfaceStats:[...surfaceStats.entries()].map(([surface,s])=>({surface,samples:s.samples,meanSpeed:round(s.speedTotal/s.samples),meanSlipAngle:round(s.slipTotal/s.samples*Math.PI/180),maxSlipAngle:round(s.maxSlipAngle*Math.PI/180),meanSlipAngleRadians:round(s.slipTotal/s.samples*Math.PI/180),maxSlipAngleRadians:round(s.maxSlipAngle*Math.PI/180),meanSlipAngleDegrees:round(s.slipTotal/s.samples),maxSlipAngleDegrees:round(s.maxSlipAngle),meanWheelSlipRatio:round(s.wheelSlipTotal/s.samples),maxWheelSlipRatio:round(s.maxWheelSlipRatio),collisionEvents:s.collisionEvents,impactEvents:s.impactEvents,meanDamage:round(s.damageTotal/s.samples),maxDamage:round(s.maxDamage)})).sort((a,b)=>b.samples-a.samples),
    maxDeviation:round(Math.max(0,...agents.map(a=>a.maxDeviation))),
    maxSlipAngle:round(Math.max(0,...agents.map(a=>a.maxSlip))),
    maxSlipAngleDegrees:round(Math.max(0,...agents.map(a=>a.maxSlip))*180/Math.PI),
    maxSpeed:round(Math.max(0,...agents.map(a=>a.maxSpeed))),
    agents:agents.map(a=>({id:a.id,cellId:a.plan.cellId,routeIndex:a.plan.routeIndex,collisionEvents:a.collisionEvents,impactEvents:a.impactEvents,stuckEvents:a.stuckEvents,offRouteEvents:a.offRouteEvents,avoidanceEvents:a.avoidanceEvents,recoveryEvents:a.recoveryEvents,recoverySuccesses:a.recoverySuccesses,recoveryFailures:a.recoveryFailures,unreachable:a.unreachable,recoveryStage:a.recoveryStage,progressStallSeconds:round(a.progressStallSeconds),lastProgressMeters:a.lastProgressMeters,engineErrors:a.engineErrors,boundaryEvents:a.boundaryEvents,maxDeviation:round(a.maxDeviation),maxSlipAngle:round(a.maxSlip),maxSpeed:round(a.maxSpeed),meanSpeed:a.speedSamples?round(a.speedTotal/a.speedSamples):0,finite:a.finite})),
    recentSamples:samples.slice(-48),incidents:events.slice(-60)
   };
  }
 };
}
