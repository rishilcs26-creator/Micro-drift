// Deterministic terrain-seated driftwood along mountain stream margins.
import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
const unit=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
export function createMountainStreamDriftwoodPlan({paths=[],terrainSurfacePlan=null,roads=[],roadIndex=null,seed=1,maxLogs=32,minLength=2.4,maxLength=6.8,minRadius=.12,maxRadius=.32,bankOffset=1.4,roadClearance=14,maxSlope=24,maxEndHeightDelta=1.25}={}){
 if(!Array.isArray(paths)||!Array.isArray(roads)||!terrainSurfacePlan||typeof terrainSurfacePlan!=='object'||!Number.isFinite(seed)||!Number.isInteger(maxLogs)||maxLogs<0||maxLogs>64||![minLength,maxLength,minRadius,maxRadius,bankOffset,roadClearance,maxSlope,maxEndHeightDelta].every(Number.isFinite)||minLength<1||maxLength<minLength||maxLength>10||minRadius<.06||maxRadius<minRadius||maxRadius>.5||bankOffset<.5||bankOffset>6||roadClearance<0||roadClearance>64||maxSlope<1||maxSlope>60||maxEndHeightDelta<.1||maxEndHeightDelta>4||(roadIndex!==null&&typeof roadIndex.isClear!=='function'))throw new RangeError('Mountain stream driftwood settings are invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain stream driftwood road descriptors are invalid');
 const valid=paths.filter(p=>p&&Number.isFinite(p.width)&&p.width>0&&Array.isArray(p.points)&&p.points.length>=8&&p.points.every(q=>q&&[q.x,q.y,q.z].every(Number.isFinite)));
 const safety=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64}),logs=[];let attempted=0,rejectedTerrain=0,rejectedSlope=0,rejectedRoad=0,rejectedBank=0;
 for(let pi=0;pi<valid.length&&logs.length<maxLogs;pi++){
  const path=valid[pi],stride=Math.max(5,Math.floor((path.points.length-2)/Math.max(1,Math.ceil(maxLogs/valid.length))));
  for(let at=3;at<path.points.length-3&&logs.length<maxLogs;at+=stride){
   const p=path.points[at],before=path.points[at-2],after=path.points[at+2],dx=after.x-before.x,dz=after.z-before.z,span=Math.hypot(dx,dz);if(span<1)continue;
   const tx=dx/span,tz=dz/span,nx=-tz,nz=tx,side=unit(seed*19+pi*31+at*7)>.5?1:-1;
   const length=minLength+unit(seed*23+pi*37+at*11)*(maxLength-minLength),radius=minRadius+unit(seed*29+pi*41+at*13)*(maxRadius-minRadius);
   const offset=path.width*.5+bankOffset+radius*.5+unit(seed*31+pi*43+at*17)*1.4,x=p.x+nx*side*offset,z=p.z+nz*side*offset;
   attempted++;
   if(!safety.isClear(x,z,roadClearance)||!safety.isClear(x-tx*length*.5,z-tz*length*.5,roadClearance)||!safety.isClear(x+tx*length*.5,z+tz*length*.5,roadClearance)){rejectedRoad++;continue;}
   const a=sampleContinuousMountainBeltSurface(terrainSurfacePlan,x-tx*length*.5,z-tz*length*.5),b=sampleContinuousMountainBeltSurface(terrainSurfacePlan,x+tx*length*.5,z+tz*length*.5),mid=sampleContinuousMountainBeltSurface(terrainSurfacePlan,x,z);
   if(!a||!b||!mid){rejectedTerrain++;continue;}
   if(Math.max(a.slope,b.slope,mid.slope)>maxSlope){rejectedSlope++;continue;}
   const endDelta=Math.abs(b.height-a.height);if(endDelta>maxEndHeightDelta){rejectedBank++;continue;}
   logs.push(Object.freeze({x,y:(a.height+b.height+mid.height)/3+radius*.62,z,length,radius,yaw:Math.atan2(-tz,tx),pitch:Math.atan2(b.height-a.height,length),rotation:unit(seed*47+pi*53+at*19)*Math.PI*2,pathIndex:pi,pointIndex:at}));
  }
 }
 return Object.freeze({logs:Object.freeze(logs),count:logs.length,attempted,rejectedTerrain,rejectedSlope,rejectedRoad,rejectedBank});
}
