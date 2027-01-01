// Deterministic small market-stall placements along outer settlement main streets.
const finite=Number.isFinite;
const intersection=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*rx)/den,u=(qx*rz-qz*rx)/den;
 return t>.02&&t<.98&&u>.02&&u<.98?{t,u}:null;
};
export function createOpenWorldSettlementMarketStallPlan(paths,{endMargin=28,junctionClearance=25,minSpacing=72,maxStalls=28,sidewalkWidth=1.7,roadsideOffset=2.5}={}){
 if(!Array.isArray(paths)||![endMargin,junctionClearance,minSpacing,sidewalkWidth,roadsideOffset].every(finite)||endMargin<12||junctionClearance<0||minSpacing<30||sidewalkWidth<1||sidewalkWidth>3||roadsideOffset<1||roadsideOffset>6||!Number.isInteger(maxStalls)||maxStalls<0||maxStalls>80)throw new RangeError('Settlement market-stall settings are invalid');
 const segments=[];
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex];if(!path||!path.settlementId||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5)continue;
  if(!['settlement-main-street','main','market-street'].includes(path.kind))continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<endMargin*2+minSpacing)continue;
   segments.push({path,pathIndex,a,b,dx,dz,length,yaw:Math.atan2(dx,dz),segmentIndex:i-1});
  }
 }
 const stalls=[];
 for(const segment of segments){
  const {path,pathIndex,a,b,dx,dz,length,yaw}=segment;
  const count=Math.max(1,Math.floor((length-endMargin*2)/minSpacing));
  for(let n=0;n<count;n++){
   if(stalls.length>=maxStalls)break;
   const along=endMargin+(n+.5)*(length-endMargin*2)/count;
   let clear=true;
   for(const other of segments){
    if(other===segment||other.path.settlementId!==path.settlementId)continue;
    const hit=intersection(a,b,other.a,other.b);
    if(hit&&Math.abs(hit.t*length-along)<junctionClearance){clear=false;break;}
   }
   if(!clear)continue;
   const side=((pathIndex+n)&1)?-1:1,t=along/length,cx=a[0]+dx*t,cz=a[1]+dz*t;
   const offset=path.width*.5+sidewalkWidth+roadsideOffset;
   const x=cx+Math.cos(yaw)*offset*side,z=cz-Math.sin(yaw)*offset*side;
   if(stalls.some(s=>s.settlementId===path.settlementId&&Math.hypot(s.x-x,s.z-z)<minSpacing*.72))continue;
   stalls.push(Object.freeze({x,z,yaw:yaw+side*Math.PI/2,roadYaw:yaw,side,settlementId:path.settlementId,
    sourceSegmentIndex:segment.segmentIndex,along,width:3.2,depth:1.75,counterHeight:1.02,canopyHeight:2.75}));
  }
 }
 return Object.freeze({stalls:Object.freeze(stalls),stallCount:stalls.length,sourceSegmentCount:segments.length,
  truncated:stalls.length===maxStalls&&segments.length>0});
}
