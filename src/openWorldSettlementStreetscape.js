// Terrain-following pedestrian edges and zebra crossings for outer settlement streets.
const finite=Number.isFinite,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const intersection=(a,b,c,d)=>{
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*sx)/den,u=(qx*rz-qz*rx)/den;
 if(t<=.02||t>=.98||u<=.02||u>=.98)return null;
 return {x:a[0]+rx*t,z:a[1]+rz*t,t,u};
};
export function createOpenWorldSettlementStreetscape(paths,{sidewalkWidth=1.7,sidewalkHeight=.14,edgeGap=.08,maxSidewalks=640,maxCrosswalks=160}={}){
 if(!Array.isArray(paths)||![sidewalkWidth,sidewalkHeight,edgeGap].every(finite)||sidewalkWidth<1||sidewalkWidth>3||sidewalkHeight<=0||sidewalkHeight>.35||edgeGap<0||!Number.isInteger(maxSidewalks)||maxSidewalks<0||maxSidewalks>2400||!Number.isInteger(maxCrosswalks)||maxCrosswalks<0||maxCrosswalks>800)throw new RangeError('Settlement streetscape settings are invalid');
 const sidewalks=[],crosswalks=[],segments=[];
 for(const path of paths){
  if(!path||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5||!path.settlementId)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   const length=distance(a,b);if(length<8)continue;
   const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),midX=(a[0]+b[0])*.5,midZ=(a[1]+b[1])*.5,offset=path.width*.5+sidewalkWidth*.5+edgeGap;
   segments.push({path,a,b,length,yaw});
   for(const side of [-1,1]){
    sidewalks.push(Object.freeze({x:midX+Math.cos(yaw)*offset*side,z:midZ-Math.sin(yaw)*offset*side,yaw,width:sidewalkWidth,length:length+Math.min(1.2,length*.04),height:sidewalkHeight,side,settlementId:path.settlementId,kind:path.kind}));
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
 }
 return Object.freeze({sidewalks:Object.freeze(sidewalks.slice(0,maxSidewalks)),crosswalks:Object.freeze(crosswalks.slice(0,maxCrosswalks)),sidewalkCount:Math.min(sidewalks.length,maxSidewalks),crosswalkStripeCount:Math.min(crosswalks.length,maxCrosswalks),intersectionCount:seen.size,sourceSegmentCount:segments.length});
}
