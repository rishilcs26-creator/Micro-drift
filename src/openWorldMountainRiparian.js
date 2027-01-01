// Terrain-conforming riparian vegetation bands along mountain streams.
import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
// Placement is deterministic, slope-aware and excluded from road safety envelopes.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainRiparianPlan({paths=[],seed=1,terrainHeightAt=null,terrainSurfacePlan=null,roads=[],roadIndex=null,reedCount=260,shrubCount=100,bankOffset=2.4,maxSlope=30,roadClearance=14}={}){
 if(!Array.isArray(paths)||!Array.isArray(roads)||!Number.isFinite(seed)||!Number.isInteger(reedCount)||reedCount<0||reedCount>600||!Number.isInteger(shrubCount)||shrubCount<0||shrubCount>260||!Number.isFinite(bankOffset)||bankOffset<1||bankOffset>8||!Number.isFinite(maxSlope)||maxSlope<1||maxSlope>60||!Number.isFinite(roadClearance)||roadClearance<0||roadClearance>64||(terrainHeightAt!==null&&typeof terrainHeightAt!=='function')||(terrainSurfacePlan!==null&&(!terrainSurfacePlan||typeof terrainSurfacePlan!=='object'))||(roadIndex!==null&&typeof roadIndex.isClear!=='function'))throw new RangeError('Mountain riparian settings are invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain riparian road descriptors are invalid');
 const valid=paths.filter(path=>path&&Number.isFinite(path.width)&&path.width>0&&Array.isArray(path.points)&&path.points.length>=4&&path.points.every(point=>point&&[point.x,point.y,point.z].every(Number.isFinite)));
 const safety=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 let invalidTerrainSamples=0,steepBankRejects=0,roadClearanceRejects=0,waterlineRejects=0,attempts=0;
 const surfaceAt=(x,z)=>terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,x,z):null;
 const sample=(x,z)=>{const surface=surfaceAt(x,z),y=surface?surface.height:terrainSurfacePlan?NaN:terrainHeightAt?terrainHeightAt(x,z):0;if(!Number.isFinite(y)){invalidTerrainSamples++;return null;}return y;};
 const slopeAt=(x,z)=>{const surface=surfaceAt(x,z);if(terrainSurfacePlan)return surface?surface.slope:null;const left=sample(x-1,z),right=sample(x+1,z),back=sample(x,z-1),front=sample(x,z+1);if([left,right,back,front].some(value=>value===null))return null;return Math.atan(Math.hypot((right-left)*.5,(front-back)*.5))*180/Math.PI;};
 const place=(count,offset,kind)=>{
  const out=[];if(!count||!valid.length)return out;
  const maxAttempts=count*48;
  for(let i=0;i<maxAttempts&&out.length<count;i++){
   const path=valid[Math.floor(unit(seed*17+i*31+offset)*valid.length)],index=1+Math.floor(unit(seed*23+i*37+offset)*(path.points.length-2)),p=path.points[index],before=path.points[index-1],after=path.points[index+1],dx=after.x-before.x,dz=after.z-before.z,length=Math.hypot(dx,dz)||1,nx=-dz/length,nz=dx/length,side=unit(seed*29+i*41+offset)>.5?1:-1;
   const distance=path.width*.5+bankOffset+(kind==='reed'?unit(seed*43+i*47+offset)*2.8:2.2+unit(seed*53+i*59+offset)*5.2),x=p.x+nx*distance*side,z=p.z+nz*distance*side;
   attempts++;
   const ground=sample(x,z);if(ground===null)continue;
   const rise=ground-p.y;if(rise< -1.4||rise>6.5){waterlineRejects++;continue;}
   const slope=slopeAt(x,z);if(slope===null)continue;if(slope>maxSlope){steepBankRejects++;continue;}
   if(!safety.isClear(x,z,roadClearance)){roadClearanceRejects++;continue;}
   out.push(Object.freeze({x,y:ground,z,scale:kind==='reed'?.68+unit(seed*61+i*67+offset)*.72:.72+unit(seed*71+i*73+offset)*.88,rotation:unit(seed*79+i*83+offset)*Math.PI*2,variant:Math.floor(unit(seed*89+i*97+offset)*4)}));
  }
  return Object.freeze(out);
 };
 const reeds=place(reedCount,211,'reed'),shrubs=place(shrubCount,419,'shrub');
 return Object.freeze({reeds,shrubs,reedCount:reeds.length,shrubCount:shrubs.length,attempts,invalidTerrainSamples,steepBankRejects,roadClearanceRejects,waterlineRejects,bankVegetationCount:reeds.length+shrubs.length});
}
