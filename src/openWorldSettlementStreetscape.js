// Short terrain-sampled pedestrian pavement modules and zebra crossings for outer settlement streets.
const finite=Number.isFinite;
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const intersection=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*sx)/den,u=(qx*rz-qz*rx)/den;
 if(t<=.02||t>=.98||u<=.02||u>=.98)return null;
 return {x:a[0]+rx*t,z:a[1]+rz*t,t,u};
};
export function createOpenWorldSettlementStreetscape(paths,{sidewalkWidth=1.7,sidewalkHeight=.14,edgeGap=.08,maxSegmentLength=12,curbWidth=.16,curbHeight=.18,curbInset=0,maxSidewalks=2400,maxCurbs=2400,maxCrosswalks=160}={}){
 if(!Array.isArray(paths)||![sidewalkWidth,sidewalkHeight,edgeGap,maxSegmentLength,curbWidth,curbHeight,curbInset].every(finite)||sidewalkWidth<1||sidewalkWidth>3||sidewalkHeight<=0||sidewalkHeight>.35||edgeGap<0||maxSegmentLength<4||maxSegmentLength>24||curbWidth<=0||curbWidth>=sidewalkWidth*.5||curbHeight<=0||curbHeight>.3||curbInset<0||curbInset>curbWidth*.5||!Number.isInteger(maxSidewalks)||maxSidewalks<0||maxSidewalks>4800||!Number.isInteger(maxCurbs)||maxCurbs<0||maxCurbs>4800||!Number.isInteger(maxCrosswalks)||maxCrosswalks<0||maxCrosswalks>800)throw new RangeError('Settlement streetscape settings are invalid');
 const sidewalks=[],crosswalks=[],tactilePavings=[],segments=[];
 for(const path of paths){
  if(!path||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5||!path.settlementId)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);if(length<8)continue;
   const yaw=Math.atan2(dx,dz),offset=path.width*.5+sidewalkWidth*.5+edgeGap;
   segments.push({path,a,b,length,yaw});
   const pieceCount=Math.ceil(length/maxSegmentLength),pieceLength=length/pieceCount;
   for(const side of [-1,1])for(let pieceIndex=0;pieceIndex<pieceCount;pieceIndex++){
    const t=(pieceIndex+.5)/pieceCount,centreX=a[0]+dx*t,centreZ=a[1]+dz*t;
    sidewalks.push(Object.freeze({
     x:centreX+Math.cos(yaw)*offset*side,z:centreZ-Math.sin(yaw)*offset*side,
     yaw,width:sidewalkWidth,length:pieceLength+Math.min(.16,pieceLength*.02),height:sidewalkHeight,
     side,settlementId:path.settlementId,kind:path.kind,sourceSegmentIndex:i-1,pieceIndex,pieceCount
    }));
   }
  }
 }
 const seen=new Set();
 for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
  const a=segments[i],b=segments[j];if(a.path.settlementId!==b.path.settlementId||a.path===b.path)continue;
  const hit=intersection(a.a,a.b,b.a,b.b);if(!hit)continue;
  const primary=a.path.kind==='settlement-main-street'?a:b.path.kind==='settlement-main-street'?b:null;if(!primary)continue;
  const key=primary.path.settlementId+':'+Math.round(hit.x*10)+':'+Math.round(hit.z*10);if(seen.has(key))continue;seen.add(key);
  for(const along of [-1.12,-.56,0,.56,1.12]){
   const x=hit.x+Math.sin(primary.yaw)*along,z=hit.z+Math.cos(primary.yaw)*along;
   crosswalks.push(Object.freeze({x,z,yaw:primary.yaw,width:primary.path.width*.78,length:.3,height:.035,settlementId:primary.path.settlementId}));
  }
  // Tactile warning pads sit just inside each curb at both ends of the marked crossing.
  // Their positions use the same local street frame as the paired sidewalks and curb modules.
  const tactileOffset=primary.path.width*.5+edgeGap+.36;
  for(const side of [-1,1]){
   tactilePavings.push(Object.freeze({
    x:hit.x+Math.cos(primary.yaw)*tactileOffset*side,
    z:hit.z-Math.sin(primary.yaw)*tactileOffset*side,
    yaw:primary.yaw,width:.72,length:1.0,height:.025,side,
    settlementId:primary.path.settlementId
   }));
  }
 }
 const boundedSidewalks=sidewalks.slice(0,maxSidewalks),boundedCrosswalks=crosswalks.slice(0,maxCrosswalks),boundedTactilePavings=tactilePavings.slice(0,maxCrosswalks*2),curbs=boundedSidewalks.map(sidewalk=>{const offset=sidewalkWidth*.5-curbWidth*.5-curbInset;return Object.freeze({x:sidewalk.x+Math.cos(sidewalk.yaw)*offset*sidewalk.side,z:sidewalk.z-Math.sin(sidewalk.yaw)*offset*sidewalk.side,yaw:sidewalk.yaw,width:curbWidth,length:sidewalk.length,height:curbHeight,side:sidewalk.side,settlementId:sidewalk.settlementId,kind:sidewalk.kind,sourceSegmentIndex:sidewalk.sourceSegmentIndex,pieceIndex:sidewalk.pieceIndex});}),boundedCurbs=curbs.slice(0,maxCurbs);
 return Object.freeze({
  sidewalks:Object.freeze(boundedSidewalks),curbs:Object.freeze(boundedCurbs),crosswalks:Object.freeze(boundedCrosswalks),tactilePavings:Object.freeze(boundedTactilePavings),
  sidewalkCount:boundedSidewalks.length,curbCount:boundedCurbs.length,crosswalkStripeCount:boundedCrosswalks.length,
  intersectionCount:seen.size,tactilePavingCount:boundedTactilePavings.length,sourceSegmentCount:segments.length,
  sidewalkTruncated:boundedSidewalks.length<sidewalks.length,curbTruncated:boundedCurbs.length<curbs.length,crosswalkTruncated:boundedCrosswalks.length<crosswalks.length,tactilePavingTruncated:boundedTactilePavings.length<tactilePavings.length
 });
}
