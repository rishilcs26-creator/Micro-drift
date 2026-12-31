// One named scenic pull-off beside each remote access trail, spaced away from settlements and existing stops.
const finite=Number.isFinite;
const NAMES=Object.freeze(['Cloudbreak Overlook','Stonewind Rise','North Rim Vista','Highland Beacon','Far Ridge Point','Wildflower Crest','Outer Horizon','Skyline Pass']);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function sampleTrail(path,t){
 const count=path.points.length-1,scaled=Math.max(0,Math.min(count-1e-9,t*count)),index=Math.floor(scaled),fraction=scaled-index,a=path.points[index],b=path.points[index+1];
 const vertex=fraction<.5?index:index+1,p=[...path.points[vertex]];
 const before=path.points[Math.max(0,vertex-1)],after=path.points[Math.min(path.points.length-1,vertex+1)];
 const dx=after[0]-before[0],dz=after[1]-before[1],length=Math.hypot(dx,dz);
 if(length<1e-6)throw new RangeError('Remote trail tangent is degenerate');
 return {point:p,yaw:Math.atan2(dx,dz)};
}
export function createOpenWorldRemoteTrailDiscoveryStops({
 trails=[],districts=[],reservedStops=[],seed=1,minSpacing=145,length=30,width=14,halfExtent=5000
}={}){
 if(!Array.isArray(trails)||trails.length!==8||trails.some(path=>!path||path.kind!=='remote-scenic-trail'||!Array.isArray(path.points)||path.points.length<5||!finite(path.width)||path.width<=0))throw new TypeError('Eight valid remote scenic trail ribbons are required');
 if(!Array.isArray(districts)||!Array.isArray(reservedStops))throw new TypeError('Remote lookout clearance collections must be arrays');
 if(!Number.isInteger(seed)||!finite(minSpacing)||minSpacing<100||!finite(length)||length<18||length>42||!finite(width)||width<8||width>18||!finite(halfExtent)||halfExtent<4800)throw new RangeError('Remote lookout placement settings are invalid');
 const stops=[],accessPaths=[];
 for(let i=0;i<trails.length;i++){
  const trail=trails[i],baseSide=(Math.imul(seed+i*7919,2654435761)>>>0)&1?1:-1,baseOffset=trail.width*.5+width*.5+4;
  let selected=null;
  // Search the full usable ribbon rather than a narrow cluster of fixed samples.
  // A small outward offset expansion handles tight topography while keeping each
  // pull-off visibly connected to its trail and within a short drive of the road.
  const samples=[.18,.26,.34,.42,.50,.58,.66,.74,.82,.90];
  const offsets=[baseOffset,baseOffset+12,baseOffset+24];
  const candidates=[];
  for(const t of samples)for(const side of [baseSide,-baseSide])for(const offset of offsets){
   const {point,yaw}=sampleTrail(trail,t),x=point[0]+Math.cos(yaw)*side*offset,z=point[1]-Math.sin(yaw)*side*offset,candidate={x,z};
   if(Math.hypot(x,z)+length*.5>halfExtent-20)continue;
   if(districts.some(d=>d&&finite(d.x)&&finite(d.z)&&distance(candidate,d)<minSpacing))continue;
   if([...reservedStops,...stops].some(other=>other&&finite(other.x)&&finite(other.z)&&distance(candidate,other)<minSpacing))continue;
   candidates.push({x,z,yaw,side,length,width,offset,anchor:point});
  }
  if(candidates.length){
   candidates.sort((a,b)=>b.offset-a.offset);
   const pick=(Math.imul(seed+i*7919,2246822519)>>>0)%Math.min(candidates.length,6);
   const candidate=candidates[pick];
   selected=Object.freeze({x:candidate.x,z:candidate.z,yaw:candidate.yaw,side:candidate.side,length,width,kind:'remote-lookout',remoteTrailIndex:i,remoteTrailName:NAMES[i]});
   accessPaths.push(Object.freeze({kind:'remote-lookout-access',width:5.8,closed:false,remoteTrailIndex:i,points:Object.freeze([Object.freeze([...candidate.anchor]),Object.freeze([candidate.x,candidate.z])])}));
  }
  if(!selected)throw new Error('Unable to place a clear remote lookout for trail '+(i+1));
  stops.push(selected);
 }
 return Object.freeze({stops:Object.freeze(stops),accessPaths:Object.freeze(accessPaths),count:stops.length,trailCount:trails.length,accessPathCount:accessPaths.length});
}
