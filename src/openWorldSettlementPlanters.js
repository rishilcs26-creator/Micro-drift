// Deterministic, low-profile planted street planters for outer settlement sidewalks.
const finite=Number.isFinite;
const crossing=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*rz)/den,u=(qx*rz-qz*rx)/den;
 return t>.015&&t<.985&&u>.015&&u<.985?{t,u}:null;
};
export function createOpenWorldSettlementPlanterPlan(paths,{spacing=104,endMargin=52,junctionClearance=24,sidewalkWidth=1.7,edgeInset=.28,planterWidth=.72,planterLength=1.35,maxPlanters=48}={}){
 if(!Array.isArray(paths)||![spacing,endMargin,junctionClearance,sidewalkWidth,edgeInset,planterWidth,planterLength].every(finite)||
  spacing<70||spacing>180||endMargin<20||junctionClearance<8||sidewalkWidth<1||sidewalkWidth>3||
  edgeInset<0||edgeInset>sidewalkWidth*.45||planterWidth<.5||planterWidth>1||planterLength<.9||planterLength>1.8||
  !Number.isInteger(maxPlanters)||maxPlanters<0||maxPlanters>160)throw new RangeError('Settlement planter settings are invalid');
 const segments=[];
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex];if(!path||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5||!path.settlementId)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<endMargin*2+8)continue;
   segments.push({path,pathIndex,a,dx,dz,length,yaw:Math.atan2(dx,dz),segmentIndex:i-1});
  }
 }
 const planters=[];
 for(const segment of segments){
  if(planters.length>maxPlanters)break;
  const {path,pathIndex,a,dx,dz,length,yaw}=segment;
  const count=Math.floor((length-endMargin*2)/spacing)+1;
  for(let i=0;i<count&&planters.length<=maxPlanters;i++){
   const along=endMargin+i*spacing;let nearJunction=false;
   for(const other of segments){
    if(other===segment||other.path.settlementId!==path.settlementId)continue;
    const hit=crossing(a,[a[0]+dx,a[1]+dz],other.a,[other.a[0]+other.dx,other.a[1]+other.dz]);
    if(hit&&Math.abs(hit.t*length-along)<junctionClearance){nearJunction=true;break;}
   }
   if(nearJunction)continue;
   const side=((pathIndex+i)&1)?-1:1,t=along/length,cx=a[0]+dx*t,cz=a[1]+dz*t;
   const offset=path.width*.5+sidewalkWidth*.5+.08-edgeInset;
   const x=cx+Math.cos(yaw)*offset*side,z=cz-Math.sin(yaw)*offset*side;
   planters.push(Object.freeze({x,z,yaw,side,width:planterWidth,length:planterLength,height:.42,
    settlementId:path.settlementId,kind:path.kind,sourceSegmentIndex:segment.segmentIndex,along}));
  }
 }
 const bounded=planters.slice(0,maxPlanters);
 return Object.freeze({planters:Object.freeze(bounded),planterCount:bounded.length,sourceSegmentCount:segments.length,truncated:bounded.length<planters.length});
}
