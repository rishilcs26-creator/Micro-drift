// Deterministic, bounded pedestrian furniture for outer settlement pavements.
const finite=Number.isFinite;
const crossing=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*rz)/den,u=(qx*rz-qz*rx)/den;
 return t>.015&&t<.985&&u>.015&&u<.985?{t,u}:null;
};
export function createOpenWorldSettlementFurniturePlan(paths,{spacing=64,endMargin=18,intersectionClearance=16,sidewalkWidth=1.7,edgeInset=.3,benchLength=1.8,binOffset=2.5,maxUnits=96}={}){
 if(!Array.isArray(paths)||![spacing,endMargin,intersectionClearance,sidewalkWidth,edgeInset,benchLength,binOffset].every(finite)||spacing<28||spacing>120||endMargin<6||intersectionClearance<0||sidewalkWidth<1||sidewalkWidth>3||edgeInset<0||edgeInset>sidewalkWidth*.45||benchLength<1.2||benchLength>2.4||binOffset<1.8||binOffset>4||!Number.isInteger(maxUnits)||maxUnits<0||maxUnits>240)throw new RangeError('Settlement furniture settings are invalid');
 const segments=[];
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex];if(!path||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5||!path.settlementId)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<endMargin*2+8)continue;
   segments.push({path,pathIndex,a,dx,dz,length,yaw:Math.atan2(dx,dz),segmentIndex:i-1});
  }
 }
 const units=[];
 for(const segment of segments){
  const {path,pathIndex,a,dx,dz,length,yaw}=segment;let emitted=0;
  const count=Math.floor((length-endMargin*2)/spacing)+1;
  for(let i=0;i<count;i++){
   const along=endMargin+i*spacing;let nearJunction=false;
   for(const other of segments){
    if(other===segment||other.path.settlementId!==path.settlementId)continue;
    const hit=crossing(a,[a[0]+dx,a[1]+dz],other.a,[other.a[0]+other.dx,other.a[1]+other.dz]);
    if(hit&&Math.abs(hit.t*length-along)<intersectionClearance){nearJunction=true;break;}
   }
   if(nearJunction)continue;
   const side=((pathIndex+emitted)&1)?-1:1,t=along/length,cx=a[0]+dx*t,cz=a[1]+dz*t;
   const offset=path.width*.5+sidewalkWidth*.5-edgeInset;
   const x=cx+Math.cos(yaw)*offset*side,z=cz-Math.sin(yaw)*offset*side;
   const bx=cx+dx/length*(along+binOffset)+Math.cos(yaw)*offset*side;
   const bz=cz+dz/length*binOffset-Math.sin(yaw)*offset*side;
   units.push(Object.freeze({x,z,yaw,side,binX:bx,binZ:bz,benchLength,settlementId:path.settlementId,kind:path.kind,sourceSegmentIndex:segment.segmentIndex,along}));
   emitted++;
  }
 }
 const bounded=units.slice(0,maxUnits);
 return Object.freeze({units:Object.freeze(bounded),unitCount:bounded.length,sourceSegmentCount:segments.length,truncated:bounded.length<units.length});
}
