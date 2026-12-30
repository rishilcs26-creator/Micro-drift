// Short, terrain-aware secondary access roads connect outer settlement pockets
// to the nearest regional road. Geometry is planned once and reused by rendering,
// road-clearance systems, traffic and vehicle physics.
const finite=Number.isFinite;
function projectToRoad(x,z,road){
 const dx=Math.sin(road.yaw)*road.length*.5,dz=Math.cos(road.yaw)*road.length*.5;
 const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,rx=bx-ax,rz=bz-az,l2=rx*rx+rz*rz;
 const t=l2?Math.max(0,Math.min(1,((x-ax)*rx+(z-az)*rz)/l2)):0;
 return {x:ax+rx*t,z:az+rz*t,t};
}
function distanceToRoadEnvelope(x,z,road){
 const p=projectToRoad(x,z,road);
 return Math.hypot(x-p.x,z-p.z)-road.width*.5;
}
function pointSegmentDistance(x,z,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,l2=dx*dx+dz*dz,t=l2?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l2)):0;
 return Math.hypot(x-a.x-dx*t,z-a.z-dz*t);
}
function sampleQuadratic(start,control,end,segments){
 const points=[];
 for(let i=0;i<=segments;i++){
  const t=i/segments,u=1-t;
  points.push(Object.freeze({x:u*u*start.x+2*u*t*control.x+t*t*end.x,z:u*u*start.z+2*u*t*control.z+t*t*end.z}));
 }
 return points;
}
function pathLength(points){let length=0;for(let i=1;i<points.length;i++)length+=Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);return length;}
function candidateIsClear(points,roads,targetIndex,width,endpoint,priorPaths,clearance){
 for(let i=1;i<points.length-1;i++){
  const p=points[i];
  for(let r=0;r<roads.length;r++){
   if(r===targetIndex||distanceToRoadEnvelope(endpoint.x,endpoint.z,roads[r])<=width+roads[r].width)continue;
   if(distanceToRoadEnvelope(p.x,p.z,roads[r])<width*.5+clearance)return false;
  }
  for(const prior of priorPaths)for(let j=1;j<prior.points.length;j++){
   if(pointSegmentDistance(p.x,p.z,prior.points[j-1],prior.points[j])<width+clearance)return false;
  }
 }
 return true;
}
export function createOpenWorldSettlementAccessRoadPlan({
 settlements=[],roads=[],seed=1,width=7.4,samples=8,curveFactor=.08,
 maxCurve=20,minimumLength=28,clearance=2.5
}={}){
 if(!Array.isArray(settlements)||!Array.isArray(roads))throw new TypeError('Settlement access roads require settlement and road arrays');
 if(!Number.isInteger(seed)||!Number.isInteger(samples)||samples<4||samples>24||
  ![width,curveFactor,maxCurve,minimumLength,clearance].every(finite)||width<4||width>12||
  curveFactor<0||curveFactor>.3||maxCurve<0||maxCurve>50||minimumLength<0||clearance<0)throw new RangeError('Settlement access road settings are invalid');
 if(roads.some(r=>!r||![r.x,r.z,r.yaw,r.length,r.width].every(finite)||r.length<=0||r.width<=0))throw new TypeError('Settlement access roads must be finite road segments');
 if(settlements.some(s=>!s||!finite(s.x)||!finite(s.z)||typeof s.id!=='string'))throw new TypeError('Settlement access anchors must have finite coordinates and IDs');
 const result=[];
 for(let i=0;i<settlements.length;i++){
  const settlement=settlements[i];
  let targetIndex=-1,target=null,best=Infinity;
  for(let r=0;r<roads.length;r++){
   const road=roads[r],projection=projectToRoad(settlement.x,settlement.z,road);
   const clearanceToRoad=Math.hypot(settlement.x-projection.x,settlement.z-projection.z)-road.width*.5;
   if(clearanceToRoad<best){best=clearanceToRoad;targetIndex=r;target={road,projection};}
  }
  if(!target||best<width+clearance)throw new Error('Settlement access anchor is not safely separated from the regional road network: '+settlement.id);
  const road=target.road,projection=target.projection,nx=Math.cos(road.yaw),nz=-Math.sin(road.yaw);
  const side=((settlement.x-projection.x)*nx+(settlement.z-projection.z)*nz)>=0?1:-1;
  const edgeOffset=Math.max(0,road.width*.5-width*.35);
  const end=Object.freeze({x:projection.x+nx*side*edgeOffset,z:projection.z+nz*side*edgeOffset});
  const start=Object.freeze({x:settlement.x,z:settlement.z}),dx=end.x-start.x,dz=end.z-start.z,distance=Math.hypot(dx,dz);
  if(distance<minimumLength)throw new Error('Settlement access road is too short: '+settlement.id);
  const perpendicular={x:-dz/distance,z:dx/distance},bend=Math.min(maxCurve,distance*curveFactor);
  const preferred=(seed+i)%2===0?1:-1,attempts=[preferred,-preferred,0];
  let chosen=null;
  for(const sign of attempts){
   const control={x:(start.x+end.x)*.5+perpendicular.x*bend*sign,z:(start.z+end.z)*.5+perpendicular.z*bend*sign};
   const points=sampleQuadratic(start,control,end,samples);
   if(candidateIsClear(points,roads,targetIndex,width,end,result,clearance)){chosen=points;break;}
  }
  if(!chosen)throw new Error('Could not route a clear settlement access road for '+settlement.id);
  result.push(Object.freeze({
   id:'settlement-access-'+settlement.id,districtId:settlement.id,
   kind:'settlement-access',width,roadIndex:targetIndex,roadKind:road.kind||'regional',
   points:Object.freeze(chosen),length:pathLength(chosen),start,end
  }));
 }
 return Object.freeze(result);
}
