// Deterministic, low-count street lamps for the outer settlement pedestrian network.
const finite=Number.isFinite;
const crossing=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*sx)/den,u=(qx*rz-qz*rx)/den;
 return t>.015&&t<.985&&u>.015&&u<.985?{t,u}:null;
};
export function createOpenWorldSettlementLightingPlan(paths,{spacing=38,endMargin=14,intersectionClearance=12,sidewalkWidth=1.7,edgeInset=.32,poleHeight=5.2,armLength=1.15,maxFixtures=240}={}){
 if(!Array.isArray(paths)||![spacing,endMargin,intersectionClearance,sidewalkWidth,edgeInset,poleHeight,armLength].every(finite)||spacing<18||spacing>80||endMargin<4||intersectionClearance<0||sidewalkWidth<1||sidewalkWidth>3||edgeInset<0||edgeInset>sidewalkWidth*.45||poleHeight<3.5||poleHeight>7||armLength<.5||armLength>2||!Number.isInteger(maxFixtures)||maxFixtures<0||maxFixtures>600)throw new RangeError('Settlement lighting settings are invalid');
 const segments=[];
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex];if(!path||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5||!path.settlementId)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<endMargin*2+4)continue;
   segments.push({path,pathIndex,a,b,dx,dz,length,yaw:Math.atan2(dx,dz),segmentIndex:i-1});
  }
 }
 const fixtures=[];
 for(const segment of segments){
  const {path,pathIndex,a,dx,dz,length,yaw}=segment;
  let emittedOnSegment=0;
  const count=Math.floor((length-endMargin*2)/spacing)+1;
  for(let i=0;i<count;i++){
   const along=endMargin+i*spacing;
   let nearJunction=false;
   for(const other of segments){
    if(other===segment||other.path.settlementId!==path.settlementId)continue;
    const hit=crossing(a,[a[0]+dx,a[1]+dz],other.a,other.b);
    if(hit&&Math.abs(hit.t*length-along)<intersectionClearance){nearJunction=true;break;}
   }
   if(nearJunction)continue;
   const side=((pathIndex+emittedOnSegment)&1)?-1:1,t=along/length;
   const cx=a[0]+dx*t,cz=a[1]+dz*t;
   const offset=path.width*.5+sidewalkWidth*.5-edgeInset;
   const x=cx+Math.cos(yaw)*offset*side,z=cz-Math.sin(yaw)*offset*side;
   const armOffset=armLength*.5,headOffset=armLength-.22;
   fixtures.push(Object.freeze({
    x,z,yaw,side,poleHeight,armLength,
    armX:x-Math.cos(yaw)*side*armOffset,armZ:z+Math.sin(yaw)*side*armOffset,
    headX:x-Math.cos(yaw)*side*headOffset,headZ:z+Math.sin(yaw)*side*headOffset,
    settlementId:path.settlementId,kind:path.kind,sourceSegmentIndex:segment.segmentIndex,along
   }));
   emittedOnSegment++;
  }
 }
 const bounded=fixtures.slice(0,maxFixtures);
 return Object.freeze({fixtures:Object.freeze(bounded),fixtureCount:bounded.length,sourceSegmentCount:segments.length,truncated:bounded.length<fixtures.length});
}
