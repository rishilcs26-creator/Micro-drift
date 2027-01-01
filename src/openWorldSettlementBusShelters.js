// Deterministic bus shelters on long outer-settlement street segments.
const finite=Number.isFinite;
function crossing(a,b,c,d){
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*rz)/den,u=(qx*rz-qz*rx)/den;
 return t>.015&&t<.985&&u>.015&&u<.985?{t,u}:null;
}
export function createOpenWorldSettlementBusShelterPlan(paths,{maxShelters=32,endMargin=34,intersectionClearance=24,sidewalkWidth=1.7,roofWidth=4.4,roofDepth=2.1,poleHeight=2.9,seatLength=2.2,offset=.55}={}){
 if(!Array.isArray(paths)||![endMargin,intersectionClearance,sidewalkWidth,roofWidth,roofDepth,poleHeight,seatLength,offset].every(finite)||
  !Number.isInteger(maxShelters)||maxShelters<0||maxShelters>96||
  endMargin<18||endMargin>60||intersectionClearance<8||intersectionClearance>48||
  sidewalkWidth<1||sidewalkWidth>3||roofWidth<3.2||roofWidth>5.5||roofDepth<1.5||roofDepth>3||
  poleHeight<2.4||poleHeight>3.8||seatLength<1.6||seatLength>3||offset<.1||offset>1.2)
  throw new RangeError('Settlement bus shelter settings are invalid');
 const segments=[];
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex];if(!path||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5||!path.settlementId)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<endMargin*2+roofDepth*3)continue;
   segments.push({path,pathIndex,a,dx,dz,length,yaw:Math.atan2(dx,dz),segmentIndex:i-1});
  }
 }
 const shelters=[],seen=new Set();
 for(const segment of segments){
  if(shelters.length>=maxShelters)break;
  const {path,pathIndex,a,dx,dz,length,yaw}=segment;
  if(seen.has(path.settlementId))continue;
  const along=length*.5;
  let nearJunction=false;
  for(const other of segments){
   if(other===segment||other.path.settlementId!==path.settlementId)continue;
   const hit=crossing(a,[a[0]+dx,a[1]+dz],other.a,[other.a[0]+other.dx,other.a[1]+other.dz]);
   if(hit&&Math.abs(hit.t*length-along)<intersectionClearance){nearJunction=true;break;}
  }
  if(nearJunction)continue;
  const side=pathIndex%2?-1:1,t=along/length,cx=a[0]+dx*t,cz=a[1]+dz*t;
  const offsetFromRoad=path.width*.5+sidewalkWidth*.5+offset;
  const x=cx+Math.cos(yaw)*offsetFromRoad*side,z=cz-Math.sin(yaw)*offsetFromRoad*side;
  shelters.push(Object.freeze({x,z,yaw,side,settlementId:path.settlementId,kind:path.kind,
   sourceSegmentIndex:segment.segmentIndex,along,roofWidth,roofDepth,poleHeight,seatLength,
   kindTag:'settlement-bus-shelter'}));
  seen.add(path.settlementId);
 }
 return Object.freeze({shelters:Object.freeze(shelters),shelterCount:shelters.length,
  sourceSegmentCount:segments.length,truncated:shelters.length===maxShelters&&segments.length>shelters.length});
}
