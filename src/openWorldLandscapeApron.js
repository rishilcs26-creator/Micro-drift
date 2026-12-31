const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Quintic smootherstep gives zero first and second derivatives at both ends,
// reducing abrupt slope changes where regional relief fades into flat road and map-edge zones.
export const sampleLandscapeApronFade=(distance,start,end)=>{
 if(![distance,start,end].every(Number.isFinite)||end<=start)throw new RangeError('Landscape fade bounds must be finite and increasing');
 return sampleLandscapeApronBlend((distance-start)/(end-start));
};
// One quintic blend curve is shared by all terrain transition layers.
export const sampleLandscapeApronBlend=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10);};
const smooth=sampleLandscapeApronBlend;
import { distanceToRoadEnvelope } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
import { sampleOpenWorldLandform, OPEN_WORLD_LANDFORMS } from './openWorldLandforms.js?v=domain-warped-fbm-2';
export function createLandscapeApronPlan({roads=[],pads=[],extent=1600,segments=160,seed=1,roadClearance=42,maxRelief=56,edgeFade=190,detailExtent=520,detailSeed=seed,detailRoadClearance=32,detailMaxRelief=13,maxRoadsideGrade=.18,landform='glaciated-valley'}={}){
 if(!Array.isArray(roads)||!Array.isArray(pads)||!Number.isFinite(extent)||extent<600||!Number.isInteger(segments)||segments<24||segments>2048||!Number.isInteger(seed)||!Number.isFinite(roadClearance)||roadClearance<0||!Number.isFinite(maxRelief)||maxRelief<0||!Number.isFinite(edgeFade)||edgeFade<=0||edgeFade>=extent||!Number.isFinite(detailExtent)||detailExtent<0||!Number.isInteger(detailSeed)||!Number.isFinite(detailRoadClearance)||detailRoadClearance<0||!Number.isFinite(detailMaxRelief)||detailMaxRelief<0||!Number.isFinite(maxRoadsideGrade)||maxRoadsideGrade<=0||maxRoadsideGrade>1||!OPEN_WORLD_LANDFORMS.includes(landform))throw new RangeError('Landscape apron settings are invalid');
 const valid=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>0&&r.width>0),positions=[],indices=[],step=extent*2/segments,side=segments+1,heights=new Float32Array(side*side),roadDistances=new Float32Array(side*side),microRelief=new Float32Array(side*side),cellRadius=step*Math.SQRT1_2;
 const flatRoadClearance=Math.max(roadClearance,detailRoadClearance)+2*cellRadius,queryMargin=flatRoadClearance+340,roadCellSize=128,roadIndex=new Map();
 const cellKey=(x,z)=>Math.floor(x/roadCellSize)+','+Math.floor(z/roadCellSize);
 const sampleMicroRelief=(x,z,nearest)=>{
  const roadFade=smooth((nearest-flatRoadClearance)/110),edge=smooth((extent-Math.max(Math.abs(x),Math.abs(z)))/edgeFade);
  const amplitude=Math.min(1.15,Math.max(0,nearest-flatRoadClearance)*maxRoadsideGrade*.12);
  const noise=(Math.sin(x*.016+seed*1.7)*Math.cos(z*.019-seed*.9)+Math.sin((x+z)*.024+seed*.43)*.4+Math.cos((x-z)*.024-seed*.71)*.3)/1.7;
  return amplitude*roadFade*edge*noise;
 };
 for(const road of valid){
  const alongX=Math.abs(Math.sin(road.yaw))*road.length*.5,lateralX=Math.abs(Math.cos(road.yaw))*road.width*.5;
  const alongZ=Math.abs(Math.cos(road.yaw))*road.length*.5,lateralZ=Math.abs(Math.sin(road.yaw))*road.width*.5;
  const minX=Math.floor((road.x-alongX-lateralX-queryMargin)/roadCellSize),maxX=Math.floor((road.x+alongX+lateralX+queryMargin)/roadCellSize);
  const minZ=Math.floor((road.z-alongZ-lateralZ-queryMargin)/roadCellSize),maxZ=Math.floor((road.z+alongZ+lateralZ+queryMargin)/roadCellSize);
  for(let cz=minZ;cz<=maxZ;cz++)for(let cx=minX;cx<=maxX;cx++){
   const key=cx+','+cz;let bucket=roadIndex.get(key);if(!bucket){bucket=[];roadIndex.set(key,bucket);}bucket.push(road);
  }
 }
 let roadCandidateChecks=0;
 for(let iz=0;iz<=segments;iz++)for(let ix=0;ix<=segments;ix++){
  const x=-extent+ix*step,z=-extent+iz*step;let nearest=Infinity;
  for(const road of roadIndex.get(cellKey(x,z))||[]){roadCandidateChecks++;nearest=Math.min(nearest,distanceToRoadEnvelope(x,z,road));}
  const broad=Math.sin(x*.0019+seed*.71)*.42+Math.cos(z*.0023-seed*.43)*.36+Math.sin((x-z)*.00135+seed)*.22,secondary=Math.sin(x*.0051+seed*1.7)*Math.cos(z*.0044-seed*.9)*.18,basin=(Math.sin(x*.00072+seed)*Math.cos(z*.00081-seed*.4)+1)*.5;
  const roadFade=smooth((nearest-flatRoadClearance)/160),outerFade=smooth((extent-Math.max(Math.abs(x),Math.abs(z)))/edgeFade);
  const apronHeight=sampleOpenWorldLandform(landform,x,z,seed,{broad,secondary,basin})*maxRelief*roadFade*outerFade;
  const detailBroad=(Math.sin(x*.0041+detailSeed)*.5+Math.cos(z*.0034-detailSeed*.7)*.5+Math.sin((x+z)*.0021)*.32)/1.32;
  const detailNoise=Math.sin(x*.018+detailSeed*2)*Math.cos(z*.015-detailSeed)*.18;
  const detailFade=smooth((nearest-flatRoadClearance)/120),detailEdge=smooth((detailExtent-Math.max(Math.abs(x),Math.abs(z)))/48);
  const detailHeight=detailExtent>0?clamp((detailBroad*.72+detailNoise+.35)*detailMaxRelief*detailFade*detailEdge,0,detailMaxRelief):0;
  const naturalHeight=Math.max(apronHeight,detailHeight);
  // Bound the roadside rise from the flat road datum. This turns the apron fade
  // into a deterministic cut/fill tie-in instead of allowing procedural relief
  // to form an abrupt bank immediately beyond the road-clearance strip.
  const gradeLimitedHeight=Math.min(naturalHeight,Math.max(0,nearest-flatRoadClearance)*maxRoadsideGrade);
  const height=Number.isFinite(gradeLimitedHeight)?gradeLimitedHeight:naturalHeight,index=iz*side+ix,microNearest=Math.min(nearest,flatRoadClearance+160),micro=sampleMicroRelief(x,z,microNearest);
  roadDistances[index]=Math.min(nearest,flatRoadClearance+340);microRelief[index]=micro;heights[index]=Math.max(0,Math.min(height+micro,Math.max(0,nearest-flatRoadClearance)*maxRoadsideGrade*.48));positions.push(x,-.13+heights[index],z);
 }
 // Relax only the road influence band; distant mountain slopes retain their authored profile.
 let gradeRelaxationUpdateCount=0;
 if(valid.length){
  const count=heights.length,queue=new Int32Array(count),queued=new Uint8Array(count);
  const bandStart=flatRoadClearance+220,bandEnd=flatRoadClearance+320,strictGrade=maxRoadsideGrade*.48;
  const gradeAt=id=>{
   const distance=roadDistances[id],t=smooth((distance-bandStart)/(bandEnd-bandStart));
   return strictGrade+(3.0-strictGrade)*t;
  };
  const maxGradeStep=step/Math.SQRT2;
  let head=0,tail=0,pending=0;
  for(let id=0;id<count;id++){queue[tail]=id;tail=(tail+1)%count;queued[id]=1;pending++;}
  const relaxNeighbour=(id,neighbour)=>{
   const allowed=Math.min(gradeAt(id),gradeAt(neighbour))*maxGradeStep;
   const limit=heights[id]+allowed;
   if(heights[neighbour]>limit+1e-6){
    heights[neighbour]=limit;gradeRelaxationUpdateCount++;
    if(!queued[neighbour]){queue[tail]=neighbour;tail=(tail+1)%count;pending++;queued[neighbour]=1;}
   }
  };
  while(pending>0){
   const id=queue[head];head=(head+1)%count;pending--;queued[id]=0;
   const ix=id%side,iz=Math.floor(id/side);
   if(ix>0)relaxNeighbour(id,id-1);
   if(ix<segments)relaxNeighbour(id,id+1);
   if(iz>0)relaxNeighbour(id,id-side);
   if(iz<segments)relaxNeighbour(id,id+side);
  }
  for(let id=0;id<count;id++)positions[id*3+1]=-.13+heights[id];
 }
 // Level each district footprint to its sampled natural centre height, then
 // blend back to the unmodified terrain. Road-clearance vertices are never moved.
 if(pads.length){
  const sampleGrid=(x,z)=>{
   const gx=(x+extent)/step,gz=(z+extent)/step,ix=Math.min(segments-1,Math.max(0,Math.floor(gx))),iz=Math.min(segments-1,Math.max(0,Math.floor(gz))),tx=clamp(gx-ix,0,1),tz=clamp(gz-iz,0,1);
   const a=heights[iz*side+ix],b=heights[iz*side+ix+1],c=heights[(iz+1)*side+ix],d=heights[(iz+1)*side+ix+1];
   return tx+tz<=1?a*(1-tx-tz)+b*tx+c*tz:a*(1-tz)+c*(1-tx)+d*(tx+tz-1);
  };
  const influence=new Float32Array(heights.length),targets=new Float32Array(heights.length);
  for(const pad of pads){
   if(!pad||![pad.x,pad.z,pad.radius,pad.fade].every(Number.isFinite)||pad.radius<0||pad.fade<=0)continue;
   if(pad.x< -extent-pad.radius-pad.fade||pad.x>extent+pad.radius+pad.fade||pad.z< -extent-pad.radius-pad.fade||pad.z>extent+pad.radius+pad.fade)continue;
   const target=sampleGrid(pad.x,pad.z),reach=pad.radius+pad.fade;
   const i0=Math.max(0,Math.floor((pad.x-reach+extent)/step)),i1=Math.min(segments,Math.ceil((pad.x+reach+extent)/step));
   const j0=Math.max(0,Math.floor((pad.z-reach+extent)/step)),j1=Math.min(segments,Math.ceil((pad.z+reach+extent)/step));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const x=-extent+i*step,z=-extent+j*step,k=j*side+i,distance=Math.hypot(x-pad.x,z-pad.z);
    if(distance>=reach)continue;
    let nearestRoad=Infinity;for(const road of roadIndex.get(cellKey(x,z))||[])nearestRoad=Math.min(nearestRoad,distanceToRoadEnvelope(x,z,road));
    if(nearestRoad<flatRoadClearance)continue;
    const weight=1-smooth((distance-pad.radius)/pad.fade);
    if(weight>influence[k]){influence[k]=weight;targets[k]=target;}
   }
  }
  for(let k=0;k<heights.length;k++)if(influence[k]>0){
   heights[k]=heights[k]*(1-influence[k])+targets[k]*influence[k];
   positions[k*3+1]=-.13+heights[k];
  }
 }
 for(let iz=0;iz<segments;iz++)for(let ix=0;ix<segments;ix++){
  const x=-extent+(ix+.5)*step,z=-extent+(iz+.5)*step;
  let roadBlocked=false;for(const road of roadIndex.get(cellKey(x,z))||[]){roadCandidateChecks++;if(distanceToRoadEnvelope(x,z,road)<roadClearance+cellRadius){roadBlocked=true;break;}}if(roadBlocked)continue;
  const a=iz*(segments+1)+ix,b=a+1,c=a+segments+1,d=c+1;indices.push(a,c,b,b,c,d);
 }
 const interpolateGrid=(values,gx,gz,ix,iz,tx,tz)=>{
  const a=values[iz*side+ix],b=values[iz*side+ix+1],c=values[(iz+1)*side+ix],d=values[(iz+1)*side+ix+1];
  return tx+tz<=1?a*(1-tx-tz)+b*tx+c*tz:b*(1-tz)+c*(1-tx)+d*(tx+tz-1);
 };
 const coarseHeightAt=(x,z)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z)||x< -extent||x>extent||z< -extent||z>extent)return 0;
  const gx=(x+extent)/step,gz=(z+extent)/step,ix=Math.min(segments-1,Math.floor(gx)),iz=Math.min(segments-1,Math.floor(gz)),tx=gx-ix,tz=gz-iz;
  return interpolateGrid(heights,gx,gz,ix,iz,tx,tz);
 };
 const heightAt=(x,z)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z)||x< -extent||x>extent||z< -extent||z>extent)return 0;
  const gx=(x+extent)/step,gz=(z+extent)/step,ix=Math.min(segments-1,Math.floor(gx)),iz=Math.min(segments-1,Math.floor(gz)),tx=gx-ix,tz=gz-iz;
  const coarse=interpolateGrid(heights,gx,gz,ix,iz,tx,tz),coarseMicro=interpolateGrid(microRelief,gx,gz,ix,iz,tx,tz),nearest=interpolateGrid(roadDistances,gx,gz,ix,iz,tx,tz);
  const detailed=clamp(coarse+sampleMicroRelief(x,z,nearest)-coarseMicro,0,maxRelief+detailMaxRelief+1.15);
  let exactNearest=Infinity;for(const road of roadIndex.get(cellKey(x,z))||[])exactNearest=Math.min(exactNearest,distanceToRoadEnvelope(x,z,road));
  const roadGradeLimit=Number.isFinite(exactNearest)?Math.max(0,exactNearest-flatRoadClearance)*maxRoadsideGrade*.48:Infinity;
  return Math.min(detailed,roadGradeLimit);
 };
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),segments,extent,vertexCount:(segments+1)**2,triangleCount:indices.length/3,heightAt,coarseHeightAt,detailExtent,detailMaxRelief,maxRelief,maxRoadsideGrade,landform,roadCandidateChecks,gradeRelaxationUpdateCount});
}
