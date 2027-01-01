// Deterministic civic forecourts and pedestrian approaches for destination landmarks.
const finite=Number.isFinite;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const LANDMARK_TYPES=new Set(['lookout','heritage-arch','observatory']);
export function createOpenWorldLandmarkForecourtPlan(buildings,{maxForecourts=24,minClearance=5,approachLength=9}={}){
 if(!Array.isArray(buildings)||!finite(minClearance)||minClearance<2||minClearance>20||!finite(approachLength)||approachLength<4||approachLength>24||!Number.isInteger(maxForecourts)||maxForecourts<0||maxForecourts>80)throw new RangeError('Landmark forecourt settings are invalid');
 const forecourts=[];
 for(let index=0;index<buildings.length&&forecourts.length<maxForecourts;index++){
  const b=buildings[index];if(!b||!LANDMARK_TYPES.has(b.landmarkType)||![b.x,b.z,b.yaw,b.width,b.depth,b.height].every(finite)||b.width<8||b.depth<8||b.height<4)continue;
  const frontX=Math.sin(b.yaw),frontZ=Math.cos(b.yaw),sideX=Math.cos(b.yaw),sideZ=-Math.sin(b.yaw);
  const plazaWidth=clamp(b.width*.82,16,30),plazaDepth=clamp(b.depth*.7,12,22);
  const centreDistance=b.depth*.5+minClearance+plazaDepth*.5;
  const x=b.x+frontX*centreDistance,z=b.z+frontZ*centreDistance;
  const approachDistance=b.depth*.5+plazaDepth+approachLength*.5+minClearance*.5;
  const approachX=b.x+frontX*approachDistance,approachZ=b.z+frontZ*approachDistance;
  const planters=[];
  for(const side of [-1,1])planters.push(Object.freeze({x:x+sideX*plazaWidth*.34,z:z+sideZ*plazaWidth*.34,yaw:b.yaw,width:plazaWidth*.22,depth:1.5,height:.62,kind:'planter'}));
  const bollards=[];
  for(const side of [-1,1])for(const along of [-.38,.38])bollards.push(Object.freeze({
   x:approachX+sideX*along*Math.min(6,plazaWidth*.34)*2,z:approachZ+sideZ*along*Math.min(6,plazaWidth*.34)*2,yaw:b.yaw,width:.24,depth:.24,height:.82,kind:'bollard'
  }));
  const plinthDistance=b.depth*.5+minClearance+plazaDepth*.28;
  const plinthX=b.x+frontX*plinthDistance,plinthZ=b.z+frontZ*plinthDistance;
  forecourts.push(Object.freeze({
   buildingIndex:index,landmarkType:b.landmarkType,x,z,yaw:b.yaw,width:plazaWidth,depth:plazaDepth,height:.22,
   approach:Object.freeze({x:approachX,z:approachZ,yaw:b.yaw,width:Math.min(6,plazaWidth*.34),length:approachLength,height:.16}),
   planters:Object.freeze(planters),bollards:Object.freeze(bollards),
   plinth:Object.freeze({x:plinthX,z:plinthZ,yaw:b.yaw,width:2.8,depth:2.8,height:.72,kind:'plinth'})
  }));
 }
 return Object.freeze({forecourts:Object.freeze(forecourts),forecourtCount:forecourts.length,
  truncated:forecourts.length===maxForecourts&&buildings.length>forecourts.length});
}
