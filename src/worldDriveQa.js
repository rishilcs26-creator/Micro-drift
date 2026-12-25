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
export function runWorldDriveQa({stepsPerMap=3600,dt=1/60}={}){
 const results=[];
 for(const map of Object.values(MAPS)){
  const route=map.route,first=route[0],next=route[1],yaw=Math.atan2(next[0]-first[0],next[1]-first[1]);
  const engine=new MacroDriftEngine();engine.reset({x:first[0],z:first[1],yaw});
  const geometry=buildTrackGeometry(map),bounds={colliders:geometry.colliders};
  let target=1,visited=0,maxDeviation=0,maxSpeed=0,nonFinite=false,driftSamples=0,boostSamples=0,stuckFrames=0,recoveries=0;
  for(let step=0;step<stepsPerMap;step++){
   const point=route[target%route.length],dx=point[0]-engine.x,dz=point[1]-engine.z,dist=Math.hypot(dx,dz);
   if(dist<4.5){target=(target+1)%route.length;visited++;if(target===0)break;}
   const desired=Math.atan2(dx,dz),error=wrap(desired-engine.yaw);
   const steer=clamp(-error/.58,-1,1);
   const corner=Math.abs(error),throttle=corner>.78?.42:corner>.42?.62:.82;
   const sim=engine.step(dt,{throttle,brake:corner>.95?.12:0,steer,handbrake:false,boost:engine.boostCharge>20,surface:'rubber'},bounds);
   stuckFrames=Math.abs(sim.speed)<.18?stuckFrames+1:0;
   if(stuckFrames>150&&recoveries<4){const pose=nearestRouteRecoveryPose(route,sim.x,sim.z,3.2);if(pose){engine.reset({x:pose.x,z:pose.z,yaw:pose.yaw});target=(target+1)%route.length;visited++;recoveries++;stuckFrames=0;continue;}}
   maxDeviation=Math.max(maxDeviation,distanceToRoute(sim.x,sim.z,route));
   maxSpeed=Math.max(maxSpeed,Math.abs(sim.speed));
   if(sim.drifting)driftSamples++;
   if(sim.boostActive)boostSamples++;
   if(!Number.isFinite(sim.x)||!Number.isFinite(sim.z)||!Number.isFinite(sim.yaw)||!Number.isFinite(sim.speed)||!Number.isFinite(sim.rpm))nonFinite=true;
   if(Math.abs(sim.speed)<.08&&step>1200)break;
  }
  const completed=visited>=route.length;
  results.push({map:map.id,name:map.name,waypointsVisited:visited,waypointsTotal:route.length,completed,maxDeviation:Number(maxDeviation.toFixed(2)),maxSpeed:Number(maxSpeed.toFixed(2)),collisions:engine.collisionCount,recoveries,damage:Number(engine.damage.toFixed(3)),nonFinite,driftSamples,boostSamples,distance:Number(engine.distance.toFixed(1))});
 }
 const failed=results.filter(r=>r.nonFinite||r.waypointsVisited<Math.max(3,Math.floor(r.waypointsTotal*.45))||r.collisions>80||r.maxDeviation>mapWidthTolerance(r.map));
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
