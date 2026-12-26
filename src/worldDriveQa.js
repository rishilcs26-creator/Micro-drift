// Isolated route-driving QA. This creates disposable simulation engines and never
// writes to the live player's engine, controls, camera, or vehicle.
import {MacroDriftEngine} from './engine.js';
import {MAPS,buildTrackGeometry} from './maps.js';
import {nearestRouteRecoveryPose} from './routeRecovery.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function distanceToRoute(x,z,route){
 let best=Infinity;
 for(let i=0;i<route.length;i++){
  const a=route[i],b=route[(i+1)%route.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;
  const t=l2?clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1):0;
  best=Math.min(best,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t));
 }
 return best;
}
export function runWorldDriveQa({stepsPerMap=480000,dt=1/60}={}) {
 const results=[];
 for(const map of Object.values(MAPS)) {
  const route=map.route,segments=[],lengths=[];let totalLength=0;
  for(let i=0;i<route.length;i++){
   const a=route[i],b=route[(i+1)%route.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   segments.push({a,b,start:totalLength,length});lengths.push(length);totalLength+=length;
  }
  const pointAt=s=>{
   let d=((s%totalLength)+totalLength)%totalLength;
   const seg=segments.find(v=>d<=v.start+v.length)||segments[segments.length-1];
   const t=clamp((d-seg.start)/Math.max(.001,seg.length),0,1);
   return [seg.a[0]+(seg.b[0]-seg.a[0])*t,seg.a[1]+(seg.b[1]-seg.a[1])*t];
  };
  // Start beyond the first rail junction; a pure-pursuit lookahead rounds corners
  // instead of driving the chassis centre into the square rail-end joints.
  let progress=5.5,lastOdometer=0;
  const first=pointAt(progress),ahead=pointAt(progress+1),yaw=Math.atan2(ahead[0]-first[0],ahead[1]-first[1]);
  const engine=new MacroDriftEngine();engine.reset({x:first[0],z:first[1],yaw});
  const geometry=buildTrackGeometry(map),bounds={colliders:geometry.colliders};
  let visited=0,maxDeviation=0,maxSpeed=0,nonFinite=false,driftSamples=0,boostSamples=0,stuckFrames=0,recoveries=0,stepsSimulated=0;
  for(let step=0;step<stepsPerMap;step++){
   stepsSimulated=step+1;
   // Project against the full route, but resolve crossings using both arc-length
   // continuity and vehicle heading. Distance-only projection can jump onto a
   // nearby return lane; a small heading penalty keeps the forward branch stable.
   const odometerDelta=Math.max(0,engine.distance-lastOdometer);lastOdometer=engine.distance;
   const predictedProgress=Math.min(totalLength,progress+odometerDelta);
   let best={distance:Infinity,score:Infinity,s:progress};
   for(const seg of segments){
    const dx=seg.b[0]-seg.a[0],dz=seg.b[1]-seg.a[1],l2=dx*dx+dz*dz;
    const t=clamp(((engine.x-seg.a[0])*dx+(engine.z-seg.a[1])*dz)/Math.max(.001,l2),0,1);
    const projectedS=seg.start+seg.length*t;
    let delta=projectedS-predictedProgress;
    if(delta< -totalLength/2)delta+=totalLength;
    else if(delta>totalLength/2)delta-=totalLength;
    const forwardWindow=Math.max(22,Math.min(70,seg.length*.12+18));
    if(delta< -18||delta>forwardWindow)continue;
    const px=seg.a[0]+dx*t,pz=seg.a[1]+dz*t,distance=Math.hypot(engine.x-px,engine.z-pz);
    const routeYaw=Math.atan2(dx,dz),headingError=Math.abs(wrap(engine.yaw-routeYaw));
    const score=distance+Math.abs(delta)*.035+headingError*.8;
    if(score<best.score)best={distance,score,s:projectedS};
   }
   if(distanceToRoute(engine.x,engine.z,route)<map.laneWidth*.5){
    progress=Math.max(progress,predictedProgress);
    if(Number.isFinite(best.distance)&&best.distance<map.laneWidth+4)progress=Math.max(progress,Math.min(best.s,predictedProgress+12));
   }
   const lookahead=clamp(6.5+Math.abs(engine.speed)*.32,6.5,12.5);
   const target=pointAt(progress+lookahead),dx=target[0]-engine.x,dz=target[1]-engine.z;
   const lateral=dx*(-Math.cos(engine.yaw))+dz*Math.sin(engine.yaw);
   const look=Math.max(3.5,Math.hypot(dx,dz));
   const curvature=2*lateral/(look*look);
   const headingNear=Math.atan2(pointAt(progress+3)[0]-pointAt(progress)[0],pointAt(progress+3)[1]-pointAt(progress)[1]);
   const headingFar=Math.atan2(pointAt(progress+15)[0]-pointAt(progress+3)[0],pointAt(progress+15)[1]-pointAt(progress+3)[1]);
   const upcomingTurn=Math.abs(wrap(headingFar-headingNear));
   const targetHeading=Math.atan2(dx,dz),targetHeadingError=wrap(targetHeading-engine.yaw);
   const steer=clamp(-targetHeadingError/engine.config.maxSteerAngle*1.15,-1,1);
   // Mutually exclusive throttle/brake prevents the isolated QA driver from
   // holding the service brakes while asking the powertrain to pull away.
   // The corner governor slows for tight bends but retains enough crawl speed
   // to clear hairpins with the same production steering and physics model.
   const targetSpeed=clamp(15.5/(1+Math.abs(curvature)*5.5+Math.abs(targetHeadingError)*.72+upcomingTurn*.55),5.2,15.5);
   const speedError=targetSpeed-engine.speed;
   const throttle=speedError>0?clamp(speedError*.58,.28,1):0;
   const brake=speedError<-.35?clamp((-speedError-.35)*.34,0,.82):0;
   const sim=engine.step(dt,{throttle,steer,brake,handbrake:false,boost:false,surface:'rubber'},bounds);
   stuckFrames=Math.abs(sim.speed)<.22?stuckFrames+1:0;
   if(stuckFrames>180&&recoveries<3){
    const pose=nearestRouteRecoveryPose(route,sim.x,sim.z,4.5);
    if(pose){engine.reset({x:pose.x,z:pose.z,yaw:pose.yaw});progress=Math.max(progress,progress+2);recoveries++;stuckFrames=0;continue;}
   }
   maxDeviation=Math.max(maxDeviation,distanceToRoute(sim.x,sim.z,route));
   maxSpeed=Math.max(maxSpeed,Math.abs(sim.speed));
   if(sim.drifting)driftSamples++;
   if(sim.boostActive)boostSamples++;
   if(!Number.isFinite(sim.x)||!Number.isFinite(sim.z)||!Number.isFinite(sim.yaw)||!Number.isFinite(sim.speed)||!Number.isFinite(sim.rpm))nonFinite=true;
   visited=Math.max(visited,Math.min(route.length,Math.floor(progress/totalLength*route.length)));
   if(progress>=totalLength-2){visited=route.length;break;}
   if(Math.abs(sim.speed)<.08&&step>1200&&stuckFrames>300)break;
  }
  const completed=visited>=route.length;
  results.push({map:map.id,name:map.name,waypointsVisited:visited,waypointsTotal:route.length,completed,stepsSimulated,simulatedMs:Math.round(stepsSimulated*dt*1000),maxDeviation:Number(maxDeviation.toFixed(2)),maxSpeed:Number(maxSpeed.toFixed(2)),collisions:engine.collisionCount,recoveries,damage:Number(engine.damage.toFixed(3)),nonFinite,driftSamples,boostSamples,distance:Number(engine.distance.toFixed(1)),routeProgress:Number(progress.toFixed(1)),routeLength:Number(totalLength.toFixed(1))});
 }
 const failed=results.filter(r=>!r.completed||r.nonFinite||r.collisions>80||r.maxDeviation>mapWidthTolerance(r.map));
 return {mapsTested:results.length,passed:results.length-failed.length,failed:failed.length,results};
}
function mapWidthTolerance(id){const map=MAPS[id];return map.laneWidth/2+4.5;}

export function runVehicleStressQa({dt=1/60,frames=300}={}){
 const scenarios=[];
 const finiteState=s=>[s.x,s.z,s.yaw,s.speed,s.rpm,s.engineTemperature,s.tractionControlCut].every(Number.isFinite);
 const drive=(name,inputs,count=frames)=>{
  const car=new MacroDriftEngine();let maxSpeed=0,driftFrames=0,boostFrames=0,allFinite=true,last=car.snapshot();
  for(let i=0;i<count;i++){
   last=car.step(dt,typeof inputs==='function'?inputs(i,last):inputs);
   maxSpeed=Math.max(maxSpeed,last.speed);
   if(last.drifting)driftFrames++;
   if(last.boostActive)boostFrames++;
   allFinite=allFinite&&finiteState(last);
  }
  scenarios.push({name,maxSpeed:Number(maxSpeed.toFixed(2)),distance:Number(last.distance.toFixed(1)),driftFrames,boostFrames,finite:allFinite,finalSpeed:Number(last.speed.toFixed(2)),temperature:Number(last.engineTemperature.toFixed(3))});
  return {car,last,allFinite,maxSpeed,driftFrames,boostFrames};
 };
 const forward=drive('forward_acceleration',{throttle:.9});
 const brakeCar=forward.car;const speedBeforeBrake=brakeCar.speed;let brakeFinite=true;
 for(let i=0;i<90;i++)brakeFinite=brakeFinite&&finiteState(brakeCar.step(dt,{brake:1}));
 scenarios.push({name:'service_braking',speedBefore:Number(speedBeforeBrake.toFixed(2)),speedAfter:Number(brakeCar.speed.toFixed(2)),finite:brakeFinite});
 const reverse=drive('reverse_drive',{throttle:.65,reverse:true});
 const drift=drive('handbrake_drift',{throttle:.8,steer:.72,handbrake:true});
 const clutch=drive('clutch_kick',{throttle:.8,steer:.62,clutchKick:true});
 const passed=forward.maxSpeed>.5&&brakeFinite&&brakeCar.speed<speedBeforeBrake&&reverse.maxSpeed>.25&&reverse.allFinite&&drift.driftFrames>0&&drift.allFinite&&clutch.allFinite;
 return {passed,scenarios};
}

export function runSurfaceGripQa(){
 const surfaces=['sandpaper','rubber','asphalt','paper','metal','honey'];
 const car=new MacroDriftEngine(),samples=[];
 let finite=true;
 for(const surface of surfaces){
  let state;
  for(let frame=0;frame<90;frame++)state=car.step(1/60,{throttle:.35,steer:0,surface});
  finite=finite&&[state.speed,state.tireGrip,state.engineTemperature].every(Number.isFinite);
  samples.push({surface,grip:Number(state.tireGrip.toFixed(4)),speed:Number(state.speed.toFixed(3))});
 }
 const grip=name=>samples.find(s=>s.surface===name)?.grip??0;
 const ordered=grip('sandpaper')>grip('rubber')&&grip('rubber')>grip('asphalt')&&grip('asphalt')>grip('paper')&&grip('paper')>grip('metal')&&grip('metal')>grip('honey');
 return {passed:finite&&ordered,finite,ordered,samples};
}

export function runRecoveryQa(){
 const results=Object.values(MAPS).map(map=>{
  const route=map.route,probes=route.map(([x,z],i)=>({x:x+(i%2?13:-13),z:z+(i%3?9:-9)}));
  const poses=probes.map(p=>nearestRouteRecoveryPose(route,p.x,p.z));
  const valid=poses.every((p,i)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.yaw)&&Number.isFinite(p.distance)&&p.distance>=0);
  const maxRecoveryDistance=Math.max(0,...poses.filter(Boolean).map(p=>p.distance));
  return {map:map.id,probes:probes.length,valid,maxRecoveryDistance:Number(maxRecoveryDistance.toFixed(2))};
 });
 return {mapsTested:results.length,passed:results.filter(r=>r.valid).length,failed:results.filter(r=>!r.valid).length,results};
}
