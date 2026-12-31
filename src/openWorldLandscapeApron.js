const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Quintic smootherstep gives zero first and second derivatives at both ends,
// reducing abrupt slope changes where regional relief fades into flat road and map-edge zones.
export const sampleLandscapeApronFade=(distance,start,end)=>{
 if(![distance,start,end].every(Number.isFinite)||end<=start)throw new RangeError('Landscape fade bounds must be finite and increasing');
 const t=clamp((distance-start)/(end-start),0,1);
 return t*t*t*(t*(t*6-15)+10);
};
const smooth=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10);};
import { distanceToRoadEnvelope } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
import { sampleOpenWorldLandform, OPEN_WORLD_LANDFORMS } from './openWorldLandforms.js?v=destination-landform-morphology-1';
export function createLandscapeApronPlan({roads=[],extent=1600,segments=160,seed=1,roadClearance=42,maxRelief=56,edgeFade=190,detailExtent=520,detailSeed=seed,detailRoadClearance=32,detailMaxRelief=13,maxRoadsideGrade=.18,landform='glaciated-valley'}={}){
 if(!Array.isArray(roads)||!Number.isFinite(extent)||extent<600||!Number.isInteger(segments)||segments<24||segments>2048||!Number.isInteger(seed)||!Number.isFinite(roadClearance)||roadClearance<0||!Number.isFinite(maxRelief)||maxRelief<0||!Number.isFinite(edgeFade)||edgeFade<=0||edgeFade>=extent||!Number.isFinite(detailExtent)||detailExtent<0||!Number.isInteger(detailSeed)||!Number.isFinite(detailRoadClearance)||detailRoadClearance<0||!Number.isFinite(detailMaxRelief)||detailMaxRelief<0||!Number.isFinite(maxRoadsideGrade)||maxRoadsideGrade<=0||maxRoadsideGrade>1||!OPEN_WORLD_LANDFORMS.includes(landform))throw new RangeError('Landscape apron settings are invalid');
 const valid=roads.filter(r=>r&&[r.x,r.z,r.yaw,r.length,r.width].every(Number.isFinite)&&r.length>0&&r.width>0),positions=[],indices=[],step=extent*2/segments,side=segments+1,heights=new Float32Array(side*side),roadDistances=new Float32Array(side*side),gradeDistances=new Float32Array(side*side),microRelief=new Float32Array(side*side),cellRadius=step*Math.SQRT1_2;
 const flatRoadClearance=Math.max(roadClearance,detailRoadClearance)+2*cellRadius,queryMargin=flatRoadClearance+77,roadCellSize=128,roadIndex=new Map();
 const cellKey=(x,z)=>Math.floor(x/roadCellSize)+','+Math.floor(z/roadCellSize);
 const sampleMicroRelief=(x,z,nearest)=>{
  const roadFade=smooth((nearest-flatRoadClearance)/72),edge=smooth((extent-Math.max(Math.abs(x),Math.abs(z)))/edgeFade);
  const amplitude=Math.min(1.15,Math.max(0,nearest-flatRoadClearance)*maxRoadsideGrade*.025);
  const noise=(Math.sin(x*.031+seed*1.7)*Math.cos(z*.037-seed*.9)+Math.sin((x+z)*.047+seed*.43)*.4+Math.cos((x-z)*.052-seed*.71)*.3)/1.7;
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
  const roadFade=smooth((nearest-flatRoadClearance)/76),outerFade=smooth((extent-Math.max(Math.abs(x),Math.abs(z)))/edgeFade);
  const apronHeight=sampleOpenWorldLandform(landform,x,z,seed,{broad,secondary,basin})*maxRelief*roadFade*outerFade;
  const detailBroad=(Math.sin(x*.0041+detailSeed)*.5+Math.cos(z*.0034-detailSeed*.7)*.5+Math.sin((x+z)*.0021)*.32)/1.32;
  const detailNoise=Math.sin(x*.018+detailSeed*2)*Math.cos(z*.015-detailSeed)*.18;
  const detailFade=smooth((nearest-flatRoadClearance)/58),detailEdge=smooth((detailExtent-Math.max(Math.abs(x),Math.abs(z)))/48);
  const detailHeight=detailExtent>0?clamp((detailBroad*.72+detailNoise+.35)*detailMaxRelief*detailFade*detailEdge,0,detailMaxRelief):0;
  const naturalHeight=Math.max(apronHeight,detailHeight);
  // Bound the roadside rise from the flat road datum. This turns the apron fade
  // into a deterministic cut/fill tie-in instead of allowing procedural relief
  // to form an abrupt bank immediately beyond the road-clearance strip.
  const gradeLimitedHeight=Math.min(naturalHeight,Math.max(0,nearest-flatRoadClearance)*maxRoadsideGrade);
  const height=Number.isFinite(gradeLimitedHeight)?gradeLimitedHeight:naturalHeight,index=iz*side+ix,microNearest=Math.min(nearest,flatRoadClearance+160),micro=sampleMicroRelief(x,z,microNearest);
  roadDistances[index]=microNearest;gradeDistances[index]=Number.isFinite(nearest)?nearest:flatRoadClearance+1600;microRelief[index]=micro;heights[index]=Math.max(0,Math.min(height+micro,Math.max(0,nearest-flatRoadClearance)*maxRoadsideGrade));positions.push(x,-.13+heights[index],z);
 }
 // Enforce a Euclidean grade ceiling on the indexed terrain before mesh emission.
 // The component cap is divided by sqrt(2), so simultaneous X/Z gradients remain
 // within maxRoadsideGrade rather than allowing a diagonal slope to exceed it.
 const gradeStep=maxRoadsideGrade*step/Math.SQRT2;
 for(let iz=0;iz<=segments;iz++)for(let ix=0;ix<=segments;ix++){
  const index=iz*side+ix;
  if(ix>0)heights[index]=Math.min(heights[index],heights[index-1]+gradeStep);
  if(iz>0)heights[index]=Math.min(heights[index],heights[index-side]+gradeStep);
 }
 for(let iz=segments;iz>=0;iz--)for(let ix=segments;ix>=0;ix--){
  const index=iz*side+ix;
  if(ix<segments)heights[index]=Math.min(heights[index],heights[index+1]+gradeStep);
  if(iz<segments)heights[index]=Math.min(heights[index],heights[index+side]+gradeStep);
 }
 for(let index=0;index<heights.length;index++)positions[index*3+1]=-.13+heights[index];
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
  const coarse=interpolateGrid(heights,gx,gz,ix,iz,tx,tz),coarseMicro=interpolateGrid(microRelief,gx,gz,ix,iz,tx,tz),nearest=interpolateGrid(roadDistances,gx,gz,ix,iz,tx,tz),gradeNearest=interpolateGrid(gradeDistances,gx,gz,ix,iz,tx,tz);
  const detailed=coarse+sampleMicroRelief(x,z,nearest)-coarseMicro,gradeCeiling=Math.max(0,gradeNearest-flatRoadClearance)*maxRoadsideGrade;
  return clamp(Math.min(detailed,gradeCeiling),0,maxRelief+detailMaxRelief+1.15);
 };
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),segments,extent,vertexCount:(segments+1)**2,triangleCount:indices.length/3,heightAt,coarseHeightAt,detailExtent,detailMaxRelief,maxRelief,maxRoadsideGrade,landform,roadCandidateChecks});
}
