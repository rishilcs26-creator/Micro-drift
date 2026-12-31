// Remote scenic access trails extend every destination to the outer edge of its 10 km world.
// The eight radial trails join the regional arterials to a continuous high-country perimeter loop.
// Coordinates remain raw map units; maps.js applies the shared world scale.
const TAU=Math.PI*2;
const finite=Number.isFinite;
const freezePoint=p=>Object.freeze([p[0],p[1]]);
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
function remoteRingPoint(angle,radius,seed){
 const wobble=1+.006*Math.sin(angle*3+seed*.17)+.0035*Math.cos(angle*5-seed*.11);
 return [Math.cos(angle)*radius*wobble,Math.sin(angle)*radius*wobble];
}
function quadratic(a,c,b,segments){
 const points=[];
 for(let i=0;i<=segments;i++){
  const t=i/segments,u=1-t;
  points.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]);
 }
 return points;
}
function pathLength(points,closed=false){
 let length=0;
 for(let i=1;i<points.length;i++)length+=distance(points[i-1],points[i]);
 if(closed)length+=distance(points.at(-1),points[0]);
 return length;
}
export function createOpenWorldRemoteTrailPlan({
 outerNodes=[],seed=1,outerRadius=590,ringSegments=64,spokeSegments=18,trailWidth=6.2,loopWidth=5.8
}={}){
 if(!Array.isArray(outerNodes)||outerNodes.length<4||outerNodes.length>12||
  outerNodes.some(p=>!p||!finite(p.x)||!finite(p.z)))throw new TypeError('Remote trail network requires four to twelve finite regional nodes');
 if(!Number.isInteger(seed)||!finite(outerRadius)||outerRadius<=550||outerRadius>=600||
  !Number.isInteger(ringSegments)||ringSegments<outerNodes.length*4||ringSegments>128||ringSegments%outerNodes.length!==0||
  !Number.isInteger(spokeSegments)||spokeSegments<8||spokeSegments>48||
  !finite(trailWidth)||trailWidth<4||trailWidth>9||!finite(loopWidth)||loopWidth<4||loopWidth>9)
  throw new RangeError('Remote trail network settings are invalid');
 const firstAngle=Math.atan2(outerNodes[0].z,outerNodes[0].x),ring=Array.from({length:ringSegments},(_,i)=>remoteRingPoint(firstAngle+i/ringSegments*TAU,outerRadius,seed));
 const stride=ringSegments/outerNodes.length,paths=[];
 for(let i=0;i<outerNodes.length;i++){
  const start=[outerNodes[i].x,outerNodes[i].z],end=ring[i*stride],dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz);
  if(length<12)throw new RangeError('Remote trail radial span is too short');
  const bend=((Math.imul(seed+i*7919,2654435761)>>>0)/4294967296-.5)*Math.min(34,length*.12);
  const control=[(start[0]+end[0])*.5-dz/length*bend,(start[1]+end[1])*.5+dx/length*bend];
  const points=quadratic(start,control,end,spokeSegments);
  paths.push(Object.freeze({kind:'remote-scenic-trail',width:trailWidth,closed:false,points:Object.freeze(points.map(freezePoint)),length:pathLength(points)}));
 }
 const loopPoints=ring.map(freezePoint);
 paths.push(Object.freeze({kind:'remote-highland-loop',width:loopWidth,closed:true,points:Object.freeze(loopPoints),length:pathLength(loopPoints,true)}));
 const all=paths.flatMap(path=>path.points),bounds=all.reduce((b,p)=>({minX:Math.min(b.minX,p[0]),maxX:Math.max(b.maxX,p[0]),minZ:Math.min(b.minZ,p[1]),maxZ:Math.max(b.maxZ,p[1])}),{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity});
 return Object.freeze({paths:Object.freeze(paths),trailCount:outerNodes.length,loopCount:1,ringSegments,spokeSegments,outerRadius,totalLength:paths.reduce((sum,path)=>sum+path.length,0),bounds});
}
