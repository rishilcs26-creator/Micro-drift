// Deterministic signal heads and stop lines at connected settlement main-street junctions.
const finite=Number.isFinite;
function intersect(a,b,c,d){
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;
 if(Math.abs(den)<1e-8)return null;
 const qx=c[0]-a[0],qz=c[1]-a[1],t=(qx*sz-qz*rz)/den,u=(qx*rz-qz*rx)/den;
 return t>.04&&t<.96&&u>.04&&u<.96?{x:a[0]+rx*t,z:a[1]+rz*t}:null;
}
export function createOpenWorldSettlementSignalPlan(paths,{maxJunctions=64,sideOffset=1.25,poleHeight=4.5,headWidth=.42,headHeight=1.08,stopLineInset=2.6}={}){
 if(!Array.isArray(paths)||![sideOffset,poleHeight,headWidth,headHeight,stopLineInset].every(finite)||!Number.isInteger(maxJunctions)||maxJunctions<0||maxJunctions>160||sideOffset<.5||sideOffset>2.5||poleHeight<3.5||poleHeight>6||headWidth<.3||headWidth>.65||headHeight<.8||headHeight<.8||headHeight>1.5||stopLineInset<1||stopLineInset>6)throw new RangeError('Settlement signal settings are invalid');
 const segments=[];
 for(const path of paths){
  if(!path||!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<5||!path.settlementId)continue;
  for(let i=1;i<path.points.length;i++){
   const a=path.points[i-1],b=path.points[i];if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(finite))continue;
   if(Math.hypot(b[0]-a[0],b[1]-a[1])<18)continue;
   segments.push({path,a,b,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])});
  }
 }
 const junctions=[];
 for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
  const a=segments[i],b=segments[j];if(a.path.settlementId!==b.path.settlementId||a.path===b.path)continue;
  const primary=a.path.kind==='settlement-main-street'?a:b.path.kind==='settlement-main-street'?b:null;
  if(!primary)continue;
  const hit=intersect(a.a,a.b,b.a,b.b);if(!hit)continue;
  const key=primary.path.settlementId+':'+Math.round(hit.x*4)+':'+Math.round(hit.z*4);
  if(junctions.some(x=>x.key===key))continue;
  junctions.push({key,x:hit.x,z:hit.z,yaw:primary.yaw,width:primary.path.width,settlementId:primary.path.settlementId});
 }
 const selected=junctions.slice(0,maxJunctions),signals=[],stopLines=[];
 for(const junction of selected){
  const c=Math.cos(junction.yaw),s=Math.sin(junction.yaw),offset=junction.width*.5+sideOffset;
  for(const side of [-1,1])signals.push(Object.freeze({
   x:junction.x+c*offset*side,z:junction.z-s*offset*side,yaw:junction.yaw+Math.PI,
   poleHeight,headWidth,headHeight,settlementId:junction.settlementId,side
  }));
  for(const approach of [-1,1])stopLines.push(Object.freeze({
   x:junction.x+c*stopLineInset*approach,z:junction.z-s*stopLineInset*approach,
   yaw:junction.yaw,width:junction.width*.86,length:.22,height:.035,settlementId:junction.settlementId,approach
  }));
 }
 return Object.freeze({signals:Object.freeze(signals),stopLines:Object.freeze(stopLines),junctionCount:selected.length,signalCount:signals.length,stopLineCount:stopLines.length,truncated:junctions.length>selected.length});
}
