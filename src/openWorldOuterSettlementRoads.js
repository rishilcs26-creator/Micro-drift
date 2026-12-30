// Connect each outer settlement to its regional-loop junction and give it a compact local street loop.
const finite=Number.isFinite;
export function createOpenWorldOuterSettlementRoadPlan({
 settlements=[],outerNodes=[],worldScale=8,
 loopHalfLength=95,loopHalfWidth=70,roadWidth=9.2,
 minimumConnectorLength=180,maximumConnectorLength=650
}={}){
 if(!Array.isArray(settlements)||!Array.isArray(outerNodes)||settlements.length!==outerNodes.length||!settlements.length)throw new TypeError('Matching outer settlements and regional nodes are required');
 if(![worldScale,loopHalfLength,loopHalfWidth,roadWidth,minimumConnectorLength,maximumConnectorLength].every(finite)||worldScale<=0||loopHalfLength<40||loopHalfWidth<30||roadWidth<6||roadWidth>14||minimumConnectorLength<0||maximumConnectorLength<=minimumConnectorLength)throw new RangeError('Outer settlement road settings are invalid');
 if(Math.max(loopHalfLength,loopHalfWidth)+roadWidth*.5>=120)throw new RangeError('Outer settlement loops exceed the reserved road-clearance envelope');
 const paths=[],roads=[];
 let totalLength=0;
 const addPath=(points,kind,closed,settlementId)=>{
  const frozenPoints=Object.freeze(points.map(point=>Object.freeze(point)));
  const path=Object.freeze({points:frozenPoints,width:roadWidth,kind,closed,settlementId});
  paths.push(path);
  const edgeCount=closed?frozenPoints.length:frozenPoints.length-1;
  for(let i=0;i<edgeCount;i++){
   const a=frozenPoints[i],b=frozenPoints[(i+1)%frozenPoints.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   if(length<1)throw new Error('Outer settlement road segment is too short');
   roads.push(Object.freeze({x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,length,width:roadWidth,yaw:Math.atan2(dx,dz),kind,settlementId}));
   totalLength+=length;
  }
 };
 for(let i=0;i<settlements.length;i++){
  const settlement=settlements[i];
  if(!settlement||![settlement.x,settlement.z,settlement.clearance].every(finite)||settlement.clearance<120)throw new TypeError('Outer settlement coordinates and road clearance must be finite and valid');
  const nodeIndex=settlement.ringIndex??i,node=Number.isInteger(nodeIndex)?outerNodes[nodeIndex]:null;
  if(!node||![node.x,node.z].every(finite))throw new TypeError('Outer settlement regional node coordinates must be finite');
  const nodeX=node.x*worldScale,nodeZ=node.z*worldScale,dx=nodeX-settlement.x,dz=nodeZ-settlement.z,distance=Math.hypot(dx,dz),connectorLength=Math.hypot(distance-loopHalfLength,loopHalfWidth);
  if(connectorLength<minimumConnectorLength||connectorLength>maximumConnectorLength)throw new RangeError('Outer settlement connector length is outside the supported range');
  const radialX=dx/distance,radialZ=dz/distance,tangentX=-radialZ,tangentZ=radialX;
  const point=(u,v)=>[settlement.x+radialX*u+tangentX*v,settlement.z+radialZ*u+tangentZ*v];
  const corners=[point(-loopHalfLength,-loopHalfWidth),point(loopHalfLength,-loopHalfWidth),point(loopHalfLength,loopHalfWidth),point(-loopHalfLength,loopHalfWidth)];
  addPath(corners,'outer-settlement-loop',true,settlement.id);
  addPath([[nodeX,nodeZ],point(loopHalfLength,loopHalfWidth)],'outer-settlement-feeder',false,settlement.id);
 }
 return Object.freeze({paths:Object.freeze(paths),roads:Object.freeze(roads),settlementCount:settlements.length,loopCount:settlements.length,feederCount:settlements.length,totalLength});
}
