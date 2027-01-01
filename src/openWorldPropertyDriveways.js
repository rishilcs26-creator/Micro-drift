// Deterministic private driveways linking suitable buildings to the nearest road edge.
const finite=Number.isFinite;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createOpenWorldPropertyDrivewayPlan(buildings,roads,{maxDriveways=140,maxDistance=48,minDistance=6,drivewayWidth=3.6,maxSegmentLength=4.5,roadEdgeInset=.65}={}){
 if(!Array.isArray(buildings)||!Array.isArray(roads)||![maxDistance,minDistance,drivewayWidth,maxSegmentLength,roadEdgeInset].every(finite)||maxDistance<10||maxDistance>90||minDistance<2||minDistance>20||drivewayWidth<2.6||drivewayWidth>5||maxSegmentLength<2||maxSegmentLength>8||roadEdgeInset<0||roadEdgeInset>2||!Number.isInteger(maxDriveways)||maxDriveways<0||maxDriveways>400)throw new RangeError('Property driveway settings are invalid');
 const driveways=[];
 for(const b of buildings){if(driveways.length>=maxDriveways)break;if(!b||!['residential','farmstead','garage','workshop'].includes(b.kind)||![b.x,b.z,b.yaw,b.depth].every(finite)||b.depth<=0)continue;
  const fx=b.x+Math.sin(b.yaw)*(b.depth*.5+2.4),fz=b.z+Math.cos(b.yaw)*(b.depth*.5+2.4);
  let nearest=null;
  for(let ri=0;ri<roads.length;ri++){const r=roads[ri];if(!r||![r.x,r.z,r.yaw,r.length,r.width].every(finite)||r.length<=0||r.width<=0)continue;
   const dx=Math.sin(r.yaw)*r.length*.5,dz=Math.cos(r.yaw)*r.length*.5,ax=r.x-dx,az=r.z-dz,rx=2*dx,rz=2*dz,l2=rx*rx+rz*rz,t=l2?clamp(((fx-ax)*rx+(fz-az)*rz)/l2,0,1):0;
   const px=ax+rx*t,pz=az+rz*t,dist=Math.hypot(fx-px,fz-pz);
   if(!nearest||dist<nearest.distance)nearest={x:px,z:pz,width:r.width,distance:dist,roadIndex:ri};
  }
  if(!nearest||nearest.distance<minDistance||nearest.distance>maxDistance)continue;
  const vx=fx-nearest.x,vz=fz-nearest.z,dist=Math.hypot(vx,vz),ux=vx/dist,uz=vz/dist;
  const endX=nearest.x+ux*(nearest.width*.5+roadEdgeInset),endZ=nearest.z+uz*(nearest.width*.5+roadEdgeInset);
  const startX=fx-ux*.8,startZ=fz-uz*.8,dx=endX-startX,dz=endZ-startZ,length=Math.hypot(dx,dz);
  if(length<minDistance||length>maxDistance+5)continue;
  const count=Math.max(1,Math.ceil(length/maxSegmentLength)),segments=[];
  for(let i=0;i<count;i++){const t=(i+.5)/count;segments.push(Object.freeze({x:startX+dx*t,z:startZ+dz*t,yaw:Math.atan2(dx,dz),length:length/count,width:drivewayWidth,kind:b.kind,districtId:b.districtId,roadIndex:nearest.roadIndex}));}
  driveways.push(Object.freeze({buildingKind:b.kind,districtId:b.districtId,distance:nearest.distance,segments:Object.freeze(segments)}));
 }
 return Object.freeze({driveways:Object.freeze(driveways),drivewayCount:driveways.length,segmentCount:driveways.reduce((n,d)=>n+d.segments.length,0),truncated:driveways.length>=maxDriveways});
}
