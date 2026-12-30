// Autonomous open-world test fleet. Every agent owns a private production physics engine;
// it never reads or writes the player's engine or controls.
import {MacroDriftEngine} from './engine.js';
import {sampleOpenWorldTraffic} from './openWorldTraffic.js';
import {createOpenWorldTrafficColliders} from './openWorldTrafficCollision.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const round=v=>Number.isFinite(v)?Number(v.toFixed(3)):null;
const finiteState=s=>[s.x,s.z,s.yaw,s.speed,s.rpm,s.slipAngle,s.damage,s.collisionCount].every(Number.isFinite);

function laneDeviation(x,z,vehicle){
 let best=Infinity;
 for(const segment of vehicle.path||[]){
  const fx=Math.sin(segment.yaw),fz=Math.cos(segment.yaw);
  for(const direction of [-1,1]){
   const ox=Math.cos(segment.yaw+ (direction<0?Math.PI:0))*vehicle.laneOffset;
   const oz=-Math.sin(segment.yaw+ (direction<0?Math.PI:0))*vehicle.laneOffset;
   const ax=segment.x+ox,az=segment.z+oz;
   const bx=segment.x+fx*segment.length+ox,bz=segment.z+fz*segment.length+oz;
   const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz;
   const t=l2?clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1):0;
   best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t));
  }
 }
 return best;
}
function nearbyStaticColliders(x,z,source,range=28){
 const colliders=source||{segments:[],circles:[]};
 const segments=(colliders.segments||[]).filter(w=>Math.max(w.x1,w.x2)+(w.radius||0)>=x-range&&Math.min(w.x1,w.x2)-(w.radius||0)<=x+range&&Math.max(w.z1,w.z2)+(w.radius||0)>=z-range&&Math.min(w.z1,w.z2)-(w.radius||0)<=z+range);
 const circles=(colliders.circles||[]).filter(o=>Math.hypot(o.x-x,o.z-z)<=range+(o.radius||0));
 return {segments,circles};
}
function vehicleSample(agent){
 const s=agent.engine.snapshot();
 const style=agent.plan.bodyStyle||0;
 return {
  x:s.x,z:s.z,yaw:s.yaw,height:.72,speed:Math.abs(s.speed),speedLimit:agent.plan.speed,
  cornerDemand:agent.plan.cornerDemand||0,paint:agent.plan.paint,bodyStyle:style,
  brake:s.brake>.08,brakeIntensity:clamp(s.brake||0,0,1),
  brakeLightIntensity:.45+clamp(s.brake||0,0,1)*1.55,
  turnSignal:false,signalSide:agent.plan.signalSide||1,
  wheelRotation:s.distance/.36,distance:s.distance,
  collisionCount:s.collisionCount,impactSpeed:s.impactSpeed,lastImpact:s.lastImpact,
  damage:s.damage,slipAngle:s.slipAngle,lateralSpeed:s.lateralSpeed,
  wheelSlipRatio:s.wheelSlipRatio,surface:s.surface,throttle:s.throttle,
  steer:s.steer,routeDeviation:laneDeviation(s.x,s.z,agent.plan)
 };
}

export function createOpenWorldTestFleet(plan=[],{mapId='unknown',maxAgents=8,sampleInterval=1,sampleCapacity=240,offRouteThreshold=6,stuckThreshold=2.5}={}){
 if(!Array.isArray(plan))throw new TypeError('Test fleet plan must be an array');
 if(!Number.isInteger(maxAgents)||maxAgents<0||maxAgents>10)throw new RangeError('Test fleet agent limit is invalid');
 if(!Number.isFinite(sampleInterval)||sampleInterval<=0||!Number.isInteger(sampleCapacity)||sampleCapacity<1)throw new RangeError('Test fleet telemetry settings are invalid');
 const agents=plan.slice(0,maxAgents).filter(v=>v&&Array.isArray(v.path)&&v.path.length&&Number.isFinite(v.length)&&v.length>0).map((vehicle,index)=>{
  const engine=new MacroDriftEngine();
  const start=sampleOpenWorldTraffic([vehicle],0)[0];
  engine.reset({x:start.x,z:start.z,yaw:start.yaw});
  return {id:'test-'+index,plan:vehicle,engine,elapsed:0,stuckFor:0,offRouteFor:0,sampleClock:0,lastCollisionCount:0,lastImpact:0,collisionEvents:0,impactEvents:0,stuckEvents:0,offRouteEvents:0,maxDeviation:0,maxSlip:0,maxSpeed:0,speedTotal:0,speedSamples:0,finite:true,events:[]};
 });
 const samples=[],events=[];
 let elapsed=0,totalSamples=0,collisionEvents=0,impactEvents=0,stuckEvents=0,offRouteEvents=0,nonFiniteFrames=0;
 const pushEvent=(agent,type,detail={})=>{
  const event={time:round(elapsed),mapId,vehicleId:agent.id,type,...detail};
  events.push(event);agent.events.push(event);
  if(events.length>300)events.shift();
  if(agent.events.length>30)agent.events.shift();
  if(type==='collision')collisionEvents++;
  if(type==='impact')impactEvents++;
  if(type==='stuck')stuckEvents++;
  if(type==='off-route')offRouteEvents++;
 };
 return {
  mapId,agents,
  step(dt,{bounds=null,surfaceAt=null,terrainHeightAt=null,player=null}={}){
   const frame=clamp(Number.isFinite(dt)?dt:0,0,.05);if(frame<=0||!agents.length)return this.getVehicles();
   elapsed+=frame;
   const before=agents.map(vehicleSample);
   const playerSample=player&&[player.x,player.z].every(Number.isFinite)?{x:player.x,z:player.z,yaw:Number.isFinite(player.yaw)?player.yaw:0}:null;
   const dynamicSamples=playerSample?[...before,playerSample]:before;
   const allDynamic=createOpenWorldTrafficColliders(dynamicSamples,{maxVehicles:Math.min(10,dynamicSamples.length)});
   for(let i=0;i<agents.length;i++){
    const agent=agents[i],engine=agent.engine;
    agent.elapsed+=frame;
    const current=before[i];
    const lookahead=clamp(.62+current.speed*.035,.72,1.12);
    const target=sampleOpenWorldTraffic([agent.plan],agent.elapsed+lookahead)[0];
    const headingError=wrap(target.yaw-engine.yaw);
    const speedTarget=clamp(agent.plan.speed*(Math.abs(headingError)>.75?.76:1),4.8,12.8);
    const speedError=speedTarget-Math.abs(engine.speed);
    const throttle=speedError>.35?clamp(.22+speedError*.28,.22,.88):0;
    const brake=speedError<-.65?clamp((-speedError-.65)*.28,0,.62):0;
    const steer=clamp(-headingError/Math.max(.1,engine.config.maxSteerAngle)*1.15,-1,1);
    const dynamicSegments=allDynamic.segments.filter((_,index)=>Math.floor(index/4)!==i);
    const dynamicColliders={segments:dynamicSegments,circles:allDynamic.circles};
    const staticColliders=nearbyStaticColliders(engine.x,engine.z,bounds?.colliders);
    const physicsBounds=bounds?{...bounds,colliders:{
     segments:[...staticColliders.segments,...dynamicColliders.segments],
     circles:[...staticColliders.circles,...dynamicColliders.circles]
    }}:{colliders:dynamicColliders};
    const previousCollisions=engine.collisionCount;
    const sim=engine.step(frame,{
     throttle,brake,steer,handbrake:false,boost:false,reverse:false,
     surface:typeof surfaceAt==='function'?surfaceAt(engine.x,engine.z):'asphalt',
     surfaceAt:typeof surfaceAt==='function'?surfaceAt:null,
     terrainHeightAt:typeof terrainHeightAt==='function'?terrainHeightAt:null
    },physicsBounds);
    const collisions=Math.max(0,sim.collisionCount-previousCollisions);
    if(collisions){agent.collisionEvents+=collisions;pushEvent(agent,'collision',{count:collisions,impactSpeed:round(sim.impactSpeed),x:round(sim.x),z:round(sim.z)});}
    const impact=Number(sim.lastImpact)||0;
    if(impact>2.2&&impact>agent.lastImpact+.15){agent.impactEvents++;pushEvent(agent,'impact',{energy:round(impact),speed:round(sim.speed),x:round(sim.x),z:round(sim.z)});}
    agent.lastImpact=impact;
    const deviation=laneDeviation(sim.x,sim.z,agent.plan);
    agent.maxDeviation=Math.max(agent.maxDeviation,deviation);
    agent.maxSlip=Math.max(agent.maxSlip,Math.abs(sim.slipAngle||0));
    agent.maxSpeed=Math.max(agent.maxSpeed,Math.abs(sim.speed));
    agent.speedTotal+=Math.abs(sim.speed);agent.speedSamples++;
    agent.finite=agent.finite&&finiteState(sim);
    if(!agent.finite){nonFiniteFrames++;pushEvent(agent,'non-finite',{x:round(sim.x),z:round(sim.z),speed:round(sim.speed)});}
    if(Math.abs(sim.speed)<.38&&throttle>.2)agent.stuckFor+=frame;else agent.stuckFor=0;
    if(agent.stuckFor>=stuckThreshold){agent.stuckEvents++;pushEvent(agent,'stuck',{duration:round(agent.stuckFor),x:round(sim.x),z:round(sim.z)});agent.stuckFor=0;}
    if(deviation>offRouteThreshold)agent.offRouteFor+=frame;else agent.offRouteFor=0;
    if(agent.offRouteFor>=1.25){agent.offRouteEvents++;pushEvent(agent,'off-route',{deviation:round(deviation),x:round(sim.x),z:round(sim.z)});agent.offRouteFor=0;}
    agent.sampleClock+=frame;
    if(agent.sampleClock>=sampleInterval){
     agent.sampleClock%=sampleInterval;
     const s=vehicleSample(agent);
     totalSamples++;samples.push({time:round(elapsed),mapId,vehicleId:agent.id,x:round(s.x),z:round(s.z),yaw:round(s.yaw),speed:round(s.speed),throttle:round(s.throttle),brake:round(s.brakeIntensity),steer:round(s.steer),slipAngle:round(s.slipAngle),wheelSlipRatio:round(s.wheelSlipRatio),surface:s.surface,routeDeviation:round(deviation),collisionCount:s.collisionCount,impactSpeed:round(s.impactSpeed),damage:round(s.damage),finite:agent.finite});
     if(samples.length>sampleCapacity)samples.shift();
    }
   }
   return this.getVehicles();
  },
  getVehicles(){return agents.map(vehicleSample);},
  getReport(){
   const speedSamples=agents.reduce((sum,a)=>sum+a.speedSamples,0),speedTotal=agents.reduce((sum,a)=>sum+a.speedTotal,0);
   return {mapId,agentCount:agents.length,elapsedSeconds:round(elapsed),sampleCount:samples.length,totalSamples,
    collisionEvents,impactEvents,stuckEvents,offRouteEvents,nonFiniteFrames,
    meanSpeed:speedSamples?round(speedTotal/speedSamples):0,
    maxDeviation:round(Math.max(0,...agents.map(a=>a.maxDeviation))),
    maxSlipAngle:round(Math.max(0,...agents.map(a=>a.maxSlip))),
    maxSpeed:round(Math.max(0,...agents.map(a=>a.maxSpeed))),
    agents:agents.map(a=>({id:a.id,routeIndex:a.plan.routeIndex,routeSlot:a.plan.routeSlot,collisionEvents:a.collisionEvents,impactEvents:a.impactEvents,stuckEvents:a.stuckEvents,offRouteEvents:a.offRouteEvents,maxDeviation:round(a.maxDeviation),maxSlipAngle:round(a.maxSlip),maxSpeed:round(a.maxSpeed),meanSpeed:a.speedSamples?round(a.speedTotal/a.speedSamples):0,finite:a.finite})),
    recentSamples:samples.slice(-48),incidents:events.slice(-40)
   };
  }
 };
}
