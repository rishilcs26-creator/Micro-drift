// Build 2.40: lightweight, route-relative road paint plans.
// Markings are visual-only and never alter vehicle grip, route geometry or collision.
export function createTrackMarkingPlan(route,width,closed=true,{dashLength=5,dashGap=7,edgeSegment=28,edgeGap=0}={}){
 if(!Array.isArray(route)||route.length<(closed?3:2)||!Number.isFinite(width)||width<=0)throw new RangeError('A valid road route and width are required');
 if(![dashLength,dashGap,edgeSegment,edgeGap].every(Number.isFinite)||dashLength<=0||dashGap<0||edgeSegment<=0||edgeGap<0)throw new RangeError('Road marking dimensions are invalid');
 const points=route.map(p=>{if(!Array.isArray(p)||p.length<2||!Number.isFinite(p[0])||!Number.isFinite(p[1]))throw new RangeError('Road route contains invalid coordinates');return p;});
 const segments=[],total=[];
 let distance=0;
 for(let i=0;i<(closed?points.length:points.length-1);i++){
  const a=points[i],b=points[(i+1)%points.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(length<1e-5)throw new RangeError('Road route contains a zero-length segment');
  segments.push({a,b,length,start:distance,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])});distance+=length;
 }
 const sample=(at)=>{const seg=segments.find((s,i)=>at<=s.start+s.length||i===segments.length-1);const t=Math.max(0,Math.min(1,(at-seg.start)/seg.length));return{x:seg.a[0]+(seg.b[0]-seg.a[0])*t,z:seg.a[1]+(seg.b[1]-seg.a[1])*t,yaw:seg.yaw};};
 const centre=[],edges=[],period=dashLength+dashGap;
 for(let at=0;at+dashLength<=distance;at+=period){const p=sample(at+dashLength/2);centre.push(Object.freeze({x:p.x,z:p.z,yaw:p.yaw,width:.16,length:dashLength}));}
 for(const side of [-1,1]){
  const step=edgeSegment+edgeGap;
  for(let at=0;at<distance;at+=step){
   const length=Math.min(edgeSegment,distance-at),p=sample(at+length/2),offset=width/2-.22;
   const x=p.x+Math.cos(p.yaw)*offset*side,z=p.z-Math.sin(p.yaw)*offset*side;
   edges.push(Object.freeze({x,z,yaw:p.yaw,width:.14,length}));
  }
 }
 return Object.freeze({centre:Object.freeze(centre),edges:Object.freeze(edges),totalLength:distance});
}
