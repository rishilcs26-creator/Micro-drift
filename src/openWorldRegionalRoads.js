// Extends each destination's central street graph into a connected regional road network.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(n,seed)=>{let x=Math.imul(n+seed,0x45d9f3b)+0x27d4eb2d;x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;};
const unit=n=>(n>>>0)/4294967296;
function nearestRoadPoint(x,z,roads){
 let best={distance:Infinity,x:0,z:0};
 for(const road of roads){
  const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5;
  const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,rx=bx-ax,rz=bz-az,l2=rx*rx+rz*rz;
  const t=l2?clamp(((x-ax)*rx+(z-az)*rz)/l2,0,1):0,px=ax+rx*t,pz=az+rz*t,distance=Math.hypot(x-px,z-pz);
  if(distance<best.distance)best={distance,x:px,z:pz};
 }
 return best;
}
export function createRegionalRoadExpansion({roads=[],seed=1,spokeCount=8,innerRadius=460,outerRadius=1080,roadWidth=9.2,ringSegments=48}={}){
 if(!Array.isArray(roads)||!roads.length||!Number.isInteger(seed)||!Number.isInteger(spokeCount)||spokeCount<4||spokeCount>16||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||innerRadius<100||outerRadius<=innerRadius||!Number.isFinite(roadWidth)||roadWidth<5||!Number.isInteger(ringSegments)||ringSegments<spokeCount*2||ringSegments>128)throw new RangeError('Regional road expansion settings are invalid');
 const paths=[],districts=[],regionalRoads=[];
 const nodes=Array.from({length:spokeCount},(_,i)=>{
  const angle=i/spokeCount*Math.PI*2+(unit(hash(i,seed))-.5)*.035;
  return {angle,x:Math.cos(angle)*outerRadius,z:Math.sin(angle)*outerRadius};
 });
 for(let i=0;i<spokeCount;i++){
  const node=nodes[i],join=nearestRoadPoint(Math.cos(node.angle)*innerRadius,Math.sin(node.angle)*innerRadius,roads);
  if(!Number.isFinite(join.distance)||join.distance>outerRadius+innerRadius)continue;
  paths.push([[join.x,join.z],[node.x,node.z]]);
  const districtAngle=node.angle+.5*Math.PI/spokeCount,side=(i%2?1:-1)*58,radius=outerRadius-175;
  districts.push(Object.freeze({
   id:'regional-'+String(i+1).padStart(2,'0'),
   name:['north','north-east','east','south-east','south','south-west','west','north-west'][i]+' regional district',
   kind:['garage','tower','garden','stunt'][i%4],
   x:Math.cos(districtAngle)*radius+Math.cos(districtAngle+Math.PI/2)*side,
   z:Math.sin(districtAngle)*radius+Math.sin(districtAngle+Math.PI/2)*side,
   radius:48,footprint:72
  }));
 }
 const ring=[];
 for(let i=0;i<=ringSegments;i++){
  const angle=i/ringSegments*Math.PI*2;
  ring.push([Math.cos(angle)*outerRadius,Math.sin(angle)*outerRadius]);
 }
 paths.push(ring);
 for(const path of paths){
  for(let i=0;i<path.length-1;i++){
   const a=path[i],b=path[i+1],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   if(length<1)continue;
   regionalRoads.push(Object.freeze({x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,length,width:roadWidth,yaw:Math.atan2(dx,dz)}));
  }
 }
 return Object.freeze({paths:Object.freeze(paths.map(path=>Object.freeze(path.map(point=>Object.freeze(point))))),roads:Object.freeze(regionalRoads),districts:Object.freeze(districts),spokeCount:paths.length-1,roadCount:regionalRoads.length});
}
