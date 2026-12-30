// Lightweight ambient traffic for open-world roads. Vehicles are scenery-only.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const freezePath=points=>Object.freeze(points.map(p=>Object.freeze({x:p.x,z:p.z,length:p.length,start:p.start,yaw:p.yaw})));
export function createOpenWorldTrafficPlan(ribbons=[],{maxVehicles=8,laneOffset=2.15,seed=1}={}){
 const cap=Math.floor(clamp(Number.isFinite(maxVehicles)?maxVehicles:8,0,10));
 const offset=clamp(Number.isFinite(laneOffset)?laneOffset:2.15,1.4,3.1);
 if(!Array.isArray(ribbons)||!cap)return Object.freeze([]);
 const paths=[];
 for(const ribbon of ribbons){
  if(!Array.isArray(ribbon)||ribbon.length<2)continue;
  const segments=[];let total=0;
  for(let i=0;i<ribbon.length-1;i++){
   const a=ribbon[i],b=ribbon[i+1];
   if(!Array.isArray(a)||!Array.isArray(b)||![a[0],a[1],b[0],b[1]].every(Number.isFinite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   if(length<8)continue;
   segments.push({x:a[0],z:a[1],length,start:total,yaw:Math.atan2(dx,dz)});total+=length;
  }
  if(total>=150&&segments.length){
   let cornerDemand=0;
   for(let i=1;i<segments.length;i++){
    const previous=segments[i-1],current=segments[i];
    const delta=Math.atan2(Math.sin(current.yaw-previous.yaw),Math.cos(current.yaw-previous.yaw));
    cornerDemand=Math.max(cornerDemand,Math.abs(delta)/Math.max(24,(previous.length+current.length)*.5));
   }
   const speedLimit=clamp(12.5-cornerDemand*120,7,12.5);
   paths.push({segments,total,speedLimit,cornerDemand});
  }
 }
 if(!paths.length)return Object.freeze([]);
 let state=(Number.isFinite(seed)?Math.floor(seed):1)>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const result=[];
 const routeOffset=paths.length>cap?(Math.floor(Number.isFinite(seed)?seed:1)>>>0)%paths.length:0;
 const selectedPathIndices=Array.from({length:cap},(_,i)=>paths.length<=cap?i%paths.length:(Math.floor((i+.5)*paths.length/cap)+routeOffset)%paths.length);
 const routeCounts=paths.map(()=>0),routeSlots=paths.map(()=>0);
 for(const pathIndex of selectedPathIndices)routeCounts[pathIndex]++;
 for(let i=0;i<cap;i++){
  const pathIndex=selectedPathIndices[i],path=paths[pathIndex],routeSlot=routeSlots[pathIndex]++,routeCount=routeCounts[pathIndex];
  const spacing=path.total*2/routeCount;
  const phase=(routeSlot+.5)*spacing+(rand()-.5)*Math.min(3,spacing*.035);
  const speed=path.speedLimit*(.72+rand()*.28);
  result.push(Object.freeze({path:freezePath(path.segments),length:path.total,speed,speedLimit:path.speedLimit,cornerDemand:path.cornerDemand,phase,laneOffset:offset,direction:routeSlot%2===0?1:-1,routeIndex:pathIndex,routeSlot,routeCount,spacing,paint:Math.floor(rand()*5),bodyStyle:Math.floor(rand()*3),signalSide:routeSlot%2===0?-1:1}));
 }
 return Object.freeze(result);
}
export function sampleOpenWorldTraffic(plan=[],elapsedSeconds=0,player=null){
 const time=Number.isFinite(elapsedSeconds)?Math.max(0,elapsedSeconds):0;
 return Object.freeze((Array.isArray(plan)?plan:[]).map(vehicle=>{
  if(!vehicle||!Array.isArray(vehicle.path)||vehicle.path.length===0||!Number.isFinite(vehicle.length)||vehicle.length<=0)return null;
  const cycle=vehicle.length*2,raw=((vehicle.phase+time*vehicle.speed)%cycle+cycle)%cycle;
  const reverse=raw>vehicle.length,distance=reverse?cycle-raw:raw;
  let segment=vehicle.path[vehicle.path.length-1];
  for(const candidate of vehicle.path)if(distance<=candidate.start+candidate.length){segment=candidate;break;}
  const t=clamp((distance-segment.start)/segment.length,0,1),yaw=segment.yaw+(reverse?Math.PI:0);
  const x=segment.x+Math.sin(segment.yaw)*segment.length*t+Math.cos(yaw)*vehicle.laneOffset;
  const z=segment.z+Math.cos(segment.yaw)*segment.length*t-Math.sin(yaw)*vehicle.laneOffset;
  const endpointDistance=Math.min(distance,vehicle.length-distance);
  const brakeBlend=clamp((24-endpointDistance)/16,0,1);
  const brakeIntensity=brakeBlend*brakeBlend*(3-2*brakeBlend);
  const turnSignal=endpointDistance<34&&((time+(vehicle.phase||0)*.017)%0.9)<.52;
  // Traffic ahead of the player gives a visible brake response when the player
  // closes quickly in the same lane. This remains a lightweight visual cue.
  let courtesyBrake=0,playerGap=Infinity;
  if(player&&Number.isFinite(player.x)&&Number.isFinite(player.z)){
   const dx=player.x-x,dz=player.z-z,forwardX=Math.sin(yaw),forwardZ=Math.cos(yaw);
   const longitudinal=dx*forwardX+dz*forwardZ,lateral=dx*Math.cos(yaw)-dz*Math.sin(yaw);
   playerGap=Math.hypot(dx,dz);
   const playerYaw=Number.isFinite(player.yaw)?player.yaw:yaw;
   const alignment=Math.cos(playerYaw-yaw);
   const playerSpeed=Number.isFinite(player.speed)?Math.max(0,player.speed):0;
   const closingSpeed=playerSpeed*alignment-vehicle.speed;
   if(longitudinal<0&&Math.abs(lateral)<4.6&&closingSpeed>1.5){
    const distanceBlend=clamp((36+longitudinal)/27,0,1);
    const closingBlend=clamp((closingSpeed-1.5)/8,0,1);
    courtesyBrake=.72*distanceBlend*distanceBlend*(3-2*distanceBlend)*closingBlend;
   }
  }
  const combinedBrake=Math.max(brakeIntensity,courtesyBrake);
  const brakeLightIntensity=.45+clamp(combinedBrake,0,1)*1.55;
  return Object.freeze({x,z,yaw,height:0.72,speed:vehicle.speed,speedLimit:vehicle.speedLimit??vehicle.speed,cornerDemand:vehicle.cornerDemand??0,paint:vehicle.paint,bodyStyle:Number.isInteger(vehicle.bodyStyle)?clamp(vehicle.bodyStyle,0,2):0,brake:combinedBrake>.08,brakeIntensity:combinedBrake,brakeLightIntensity,courtesyBrake,playerGap,reverse,turnaround:endpointDistance<8,turnSignal,signalSide:vehicle.signalSide===1?1:-1,wheelRotation:time*vehicle.speed/.36,distance});
 }).filter(Boolean));
}
