// Deterministic settlement street-name and direction sign placements.
const finite=Number.isFinite;
const intersects=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*rz)/den,u=(qx*rz-qz*rx)/den;
 return t>.02&&t<.98&&u>.02&&u<.98?{t,u}:null;
};
export function createOpenWorldSettlementSignPlan(paths,{endMargin=22,intersectionClearance=19,sidewalkWidth=1.7,edgeInset=.28,maxSigns=48}={}){
 if(!Array.isArray(paths)||![endMargin,intersectionClearance,sidewalkWidth,edgeInset].every(finite)||endMargin<8||intersectionClearance<0||sidewalkWidth<1||sidewalkWidth>3||edgeInset<0||edgeInset>sidewalkWidth*.45||!Number.isInteger(maxSigns)||maxSigns<0||maxSigns>120)throw new RangeError('Settlement sign settings are invalid');
 const segments=[];
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex];if(!path||!path.settlementId||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<endMargin*2+12)continue;
   segments.push({path,pathIndex,a,dx,dz,length,yaw:Math.atan2(dx,dz),segmentIndex:i-1});
  }
 }
 const signs=[];
 for(const segment of segments){
  if(signs.length>=maxSigns)break;
  const {path,pathIndex,a,dx,dz,length,yaw}=segment,along=Math.max(endMargin,Math.min(length-endMargin,length*.5));
  let junctionClear=true;
  for(const other of segments){
   if(other===segment||other.path.settlementId!==path.settlementId)continue;
   const hit=intersects(a,[a[0]+dx,a[1]+dz],other.a,[other.a[0]+other.dx,other.a[1]+other.dz]);
   if(hit&&Math.abs(hit.t*length-along)<intersectionClearance){junctionClear=false;break;}
  }
  if(!junctionClear)continue;
  const side=(pathIndex&1)?-1:1,t=along/length,cx=a[0]+dx*t,cz=a[1]+dz*t;
  const offset=path.width*.5+sidewalkWidth*.5-edgeInset;
  const x=cx+Math.cos(yaw)*offset*side,z=cz-Math.sin(yaw)*offset*side;
  signs.push(Object.freeze({x,z,yaw,side,settlementId:path.settlementId,kind:path.kind,sourceSegmentIndex:segment.segmentIndex,along,boardWidth:1.35,boardHeight:.62,poleHeight:2.15}));
 }
 return Object.freeze({signs:Object.freeze(signs),signCount:signs.length,sourceSegmentCount:segments.length,truncated:segments.length>signs.length&&signs.length===maxSigns});
}
