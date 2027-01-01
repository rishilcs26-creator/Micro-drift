// Deterministic curbside drainage grates for settlement street segments.
const finite=Number.isFinite;
const cross=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*rz)/den,u=(qx*rz-qz*rx)/den;
 return t>.02&&t<.98&&u>.02&&u<.98?{t,u}:null;
};
export function createOpenWorldSettlementDrainagePlan(paths,{spacing=38,endMargin=12,junctionClearance=13,sidewalkWidth=1.7,curbInset=.22,maxGrates=120}={}){
 if(!Array.isArray(paths)||![spacing,endMargin,junctionClearance,sidewalkWidth,curbInset].every(finite)||spacing<18||spacing>90||endMargin<5||junctionClearance<0||sidewalkWidth<1||sidewalkWidth>3||curbInset<0||curbInset>.6||!Number.isInteger(maxGrates)||maxGrates<0||maxGrates>300)throw new RangeError('Settlement drainage settings are invalid');
 const segments=[];
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex];if(!path||!path.settlementId||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<endMargin*2+4)continue;
   segments.push({path,pathIndex,a,dx,dz,length,yaw:Math.atan2(dx,dz),segmentIndex:i-1});
  }
 }
 const grates=[];
 for(const seg of segments){
  const count=Math.floor((seg.length-endMargin*2)/spacing)+1;
  for(let i=0;i<count&&grates.length<maxGrates;i++){
   const along=endMargin+i*spacing;
   let blocked=false;
   for(const other of segments){
    if(other===seg||other.path.settlementId!==seg.path.settlementId)continue;
    const hit=cross(seg.a,[seg.a[0]+seg.dx,seg.a[1]+seg.dz],other.a,[other.a[0]+other.dx,other.a[1]+other.dz]);
    if(hit&&Math.abs(hit.t*seg.length-along)<junctionClearance){blocked=true;break;}
   }
   if(blocked)continue;
   const t=along/seg.length,cx=seg.a[0]+seg.dx*t,cz=seg.a[1]+seg.dz*t;
   const side=((seg.pathIndex+i)&1)?-1:1,offset=seg.path.width*.5+sidewalkWidth-curbInset;
   grates.push(Object.freeze({x:cx+Math.cos(seg.yaw)*offset*side,z:cz-Math.sin(seg.yaw)*offset*side,
    yaw:seg.yaw,side,width:.72,length:.24,settlementId:seg.path.settlementId,sourceSegmentIndex:seg.segmentIndex,along}));
  }
 }
 return Object.freeze({grates:Object.freeze(grates),grateCount:grates.length,sourceSegmentCount:segments.length,truncated:grates.length>=maxGrates});
}
