// Local recovery waypoint selection for autonomous QA cars.
// Rejoin the existing coverage sweep without teleporting across untested terrain.
const finite=Number.isFinite;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pointSegmentDistance=(px,pz,s)=>{
 const dx=s.x2-s.x1,dz=s.z2-s.z1,l2=dx*dx+dz*dz;
 const t=l2?clamp(((px-s.x1)*dx+(pz-s.z1)*dz)/l2,0,1):0;
 return Math.hypot(px-(s.x1+dx*t),pz-(s.z1+dz*t));
};
const clearanceAt=(x,z,colliders,radius)=>{
 for(const c of colliders?.circles||[])if(finite(c.x)&&finite(c.z)&&Math.hypot(x-c.x,z-c.z)<radius+Math.max(0,c.radius||0))return false;
 for(const s of colliders?.segments||[])if([s.x1,s.z1,s.x2,s.z2].every(finite)&&pointSegmentDistance(x,z,s)<radius+Math.max(0,s.radius||0))return false;
 return true;
};
export function segmentSegmentDistance(a,b){
 if(!a||!b||![a.x1,a.z1,a.x2,a.z2,b.x1,b.z1,b.x2,b.z2].every(finite))return Infinity;
 const orient=(ax,az,bx,bz,cx,cz)=>(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
 const onSegment=(ax,az,bx,bz,cx,cz)=>cx>=Math.min(ax,bx)-1e-9&&cx<=Math.max(ax,bx)+1e-9&&cz>=Math.min(az,bz)-1e-9&&cz<=Math.max(az,bz)+1e-9;
 const o1=orient(a.x1,a.z1,a.x2,a.z2,b.x1,b.z1),o2=orient(a.x1,a.z1,a.x2,a.z2,b.x2,b.z2);
 const o3=orient(b.x1,b.z1,b.x2,b.z2,a.x1,a.z1),o4=orient(b.x1,b.z1,b.x2,b.z2,a.x2,a.z2);
 if(((o1>0&&o2<0)||(o1<0&&o2>0))&&((o3>0&&o4<0)||(o3<0&&o4>0)))return 0;
 if(Math.abs(o1)<1e-9&&onSegment(a.x1,a.z1,a.x2,a.z2,b.x1,b.z1))return 0;
 if(Math.abs(o2)<1e-9&&onSegment(a.x1,a.z1,a.x2,a.z2,b.x2,b.z2))return 0;
 if(Math.abs(o3)<1e-9&&onSegment(b.x1,b.z1,b.x2,b.z2,a.x1,a.z1))return 0;
 if(Math.abs(o4)<1e-9&&onSegment(b.x1,b.z1,b.x2,b.z2,a.x2,a.z2))return 0;
 return Math.min(pointSegmentDistance(a.x1,a.z1,b),pointSegmentDistance(a.x2,a.z2,b),pointSegmentDistance(b.x1,b.z1,a),pointSegmentDistance(b.x2,b.z2,a));
}
const lineClear=(x,z,tx,tz,colliders,radius)=>{
 const line={x1:x,z1:z,x2:tx,z2:tz};
 for(const c of colliders?.circles||[])if(finite(c.x)&&finite(c.z)&&pointSegmentDistance(c.x,c.z,line)<radius+Math.max(0,c.radius||0))return false;
 for(const s of colliders?.segments||[])if([s.x1,s.z1,s.x2,s.z2].every(finite)&&segmentSegmentDistance(line,s)<radius+Math.max(0,s.radius||0))return false;
 return true;
};
export function chooseFleetRecoveryWaypoint({x,z,plan,colliders={segments:[],circles:[]},attempt=0,vehicleRadius=1.8}={}){
 if(![x,z,vehicleRadius].every(finite)||vehicleRadius<=0||!Array.isArray(plan?.path)||!plan.path.length)return null;
 let nearest=null;
 for(const segment of plan.path){
  const dx=Math.sin(segment.yaw)*segment.length,dz=Math.cos(segment.yaw)*segment.length;
  const l2=dx*dx+dz*dz,t=l2?clamp(((x-segment.x)*dx+(z-segment.z)*dz)/l2,0,1):0;
  const px=segment.x+dx*t,pz=segment.z+dz*t,distanceSq=(x-px)**2+(z-pz)**2;
  if(!nearest||distanceSq<nearest.distanceSq)nearest={segment,t,distanceSq,routeDistance:(segment.start||0)+t*segment.length};
 }
 if(!nearest)return null;
 const offsets=attempt%2===0?[0,8,-8,14,-14]:[0,-8,8,-14,14],lookaheads=[10,18,28,40,54];
 let best=null;
 for(const ahead of lookaheads){
  const routeDistance=nearest.routeDistance+ahead;
  const segment=plan.path.find(s=>routeDistance<=(s.start||0)+s.length+1e-6)||plan.path[plan.path.length-1];
  if(!segment)continue;
  const t=clamp((routeDistance-(segment.start||0))/Math.max(.001,segment.length),0,1);
  const bx=segment.x+Math.sin(segment.yaw)*segment.length*t,bz=segment.z+Math.cos(segment.yaw)*segment.length*t;
  const nx=Math.cos(segment.yaw),nz=-Math.sin(segment.yaw);
  for(const offset of offsets){
   const tx=bx+nx*offset,tz=bz+nz*offset;
   if(!clearanceAt(tx,tz,colliders,vehicleRadius)||!lineClear(x,z,tx,tz,colliders,vehicleRadius))continue;
   const distance=Math.hypot(tx-x,tz-z),score=distance+Math.abs(offset)*1.8+ahead*.12;
   if(!best||score<best.score)best={x:tx,z:tz,yaw:segment.yaw,score,routeDistance,offset,distance};
  }
 }
 return best;
}
