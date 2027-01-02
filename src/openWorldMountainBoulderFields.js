// Deterministic alpine boulder fields follow the rendered mountain facets.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const x=Math.sin(n*173.31+47.9)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainBoulderFieldPlan({
 terrain=[],peaks=[],roads=[],roadIndex=null,innerRadius=1350,outerRadius=3650,
 angularSegments=192,radialSegments=20,seed=1,boulderCount=240,maxSlope=34,
 minSpacing=9,roadClearance=18,rockClearance=42
}={}){
 if(!Array.isArray(terrain)||!terrain.length||!Array.isArray(peaks)||!Array.isArray(roads)||
  (roadIndex&&typeof roadIndex.isClear!=='function')||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||outerRadius<=innerRadius||
  !Number.isInteger(angularSegments)||angularSegments<8||!Number.isInteger(radialSegments)||radialSegments<2||
  !Number.isFinite(seed)||!Number.isInteger(boulderCount)||boulderCount<0||boulderCount>420||
  ![maxSlope,minSpacing,roadClearance,rockClearance].every(Number.isFinite)||maxSlope<=0||maxSlope>80||minSpacing<0||roadClearance<0||rockClearance<0)
  throw new RangeError('Mountain boulder field settings are invalid');
 const expected=(radialSegments+1)*(angularSegments+1)*3;
 if(terrain.length!==expected||!terrain.every(Number.isFinite))throw new RangeError('Mountain boulder terrain grid is invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain boulder road descriptors are invalid');
 const surfacePlan={positions:terrain,angularSegments,radialSegments,innerRadius,outerRadius};
 const safety=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 const validPeaks=peaks.filter(p=>p&&[p.x,p.z,p.width,p.height].every(Number.isFinite)&&p.width>0&&p.height>0);
 const accepted=[];
 // Cluster centres produce natural talus and meadow-edge groupings rather than a uniform grid.
 const clusters=Array.from({length:22},(_,i)=>{const a=unit(seed*61+i*17)*Math.PI*2,r=innerRadius+100+unit(seed*83+i*29)*(outerRadius-innerRadius-200);return{x:Math.cos(a)*r,z:Math.sin(a)*r,radius:95+unit(seed*107+i*31)*210};});
 for(let i=0;i<boulderCount*24&&accepted.length<boulderCount;i++){
  const cluster=clusters[i%clusters.length],a=unit(seed*131+i*19)*Math.PI*2,r=cluster.radius*Math.sqrt(unit(seed*151+i*23));
  const x=cluster.x+Math.cos(a)*r,z=cluster.z+Math.sin(a)*r;
  const radius=Math.hypot(x,z);if(radius<innerRadius||radius>outerRadius||!safety.isClear(x,z,roadClearance))continue;
  if(validPeaks.some(p=>Math.hypot(x-p.x,z-p.z)<p.width*.72+rockClearance))continue;
  const surface=sampleContinuousMountainBeltSurface(surfacePlan,x,z);if(!surface||surface.slope>maxSlope)continue;
  const scale=.65+unit(seed*181+i*37)*2.15;
  if(accepted.some(b=>Math.hypot(x-b.x,z-b.z)<Math.max(minSpacing,scale*.95)))continue;
  accepted.push(Object.freeze({x,y:surface.height,z,normalX:surface.normalX,normalY:surface.normalY,normalZ:surface.normalZ,
   scaleX:scale*(.72+unit(seed+i*41)*.62),scaleY:scale*(.48+unit(seed+i*43)*.48),scaleZ:scale*(.72+unit(seed+i*47)*.62),
   rotation:unit(seed*191+i*53)*Math.PI*2,variant:Math.floor(unit(seed*211+i*59)*3),slope:surface.slope}));
 }
 return Object.freeze({boulders:Object.freeze(accepted),count:accepted.length,requestedCount:boulderCount,shortfall:boulderCount-accepted.length});
}
