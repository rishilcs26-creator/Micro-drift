// Deterministic, connected regional road hierarchy for each open-world destination.
// Roads are authored as a graph first, then sampled into smooth centreline ribbons.
// Coordinates are raw map units; maps.js applies MAP_WORLD_SCALE when baking geometry.
import {getOpenWorldDestinationProfile,createDestinationRoadTopology} from './openWorldDestinationProfiles.js?v=destination-topologies-1';
const TAU=Math.PI*2;
const hash=(value,seed=0)=>{
 let h=(seed>>>0)^0x9e3779b9;
 for(let i=0;i<String(value).length;i++){h^=String(value).charCodeAt(i);h=Math.imul(h,0x85ebca6b);h^=h>>>13;}
 return h>>>0;
};
const unit=n=>(n>>>0)/4294967296;
const point=(x,z)=>Object.freeze({x,z});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const sampleQuadratic=(a,c,b,segments)=>{
 const points=[];
 for(let i=0;i<=segments;i++){
  const t=i/segments,u=1-t;
  points.push(point(u*u*a.x+2*u*t*c.x+t*t*b.x,u*u*a.z+2*u*t*c.z+t*t*b.z));
 }
 return points;
};
function ringPoint(angle,radius,seed,phase){
 const wobble=1+.035*Math.sin(angle*3+seed*.31+phase)+.018*Math.cos(angle*5-seed*.17+phase*1.7);
 return point(Math.cos(angle)*radius*wobble,Math.sin(angle)*radius*wobble);
}
function closedRing(nodes,segmentsPerEdge){
 const points=[];
 for(let i=0;i<nodes.length;i++){
  const a=nodes[i],b=nodes[(i+1)%nodes.length];
  for(let j=0;j<segmentsPerEdge;j++){
   const t=j/segmentsPerEdge;
   points.push(point(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t));
  }
 }
 return points;
}
function roundedHub(node,angle,radius,segments){
 const radial=point(Math.cos(angle),Math.sin(angle));
 const centre=point(node.x+radial.x*radius,node.z+radial.z*radius);
 const points=[];
 for(let i=0;i<segments;i++){
  const a=angle+Math.PI+i/segments*TAU;
  points.push(point(centre.x+Math.cos(a)*radius,centre.z+Math.sin(a)*radius));
 }
 points[0]=node;
 return points;
}
function endpointKey(p){return Math.round(p.x*1000)+','+Math.round(p.z*1000);}
function uniqueCoreEndpoints(paths){
 const out=new Map();
 for(const path of paths||[]){
  if(!Array.isArray(path)||path.length<2)continue;
  for(const p of [path[0],path[path.length-1]]){
   if(!Array.isArray(p)||!p.every(Number.isFinite))continue;
   const q=point(p[0],p[1]);out.set(endpointKey(q),q);
  }
 }
 return [...out.values()];
}

/**
 * Produces a connected regional network: an inner distributor loop, eight
 * terrain-following-style radial arterials, an outer regional loop and local
 * access loops at each outer junction. Existing destination streets are
 * connected to the distributor loop by short feeder roads where practical.
 *
 * The terrain is currently authored at a common road datum; this function does
 * not pretend to grade roads against a heightfield. That is a separate physics
 * and terrain integration milestone.
 */
export function createOpenWorldRegionalRoadPlan({
 mapId='desk',seed=1,innerRadius=38,outerRadius=540,radialCount=8,
 ringSegments=32,radialSegments=12,hubRadius=9,hubSegments=8,
 existingPaths=[],maxCoreConnectorDistance=58
}={}){
 if(typeof mapId!=='string'||!mapId.trim()||!Number.isInteger(seed)||
  ![innerRadius,outerRadius,hubRadius,maxCoreConnectorDistance].every(Number.isFinite)||
  innerRadius<18||outerRadius<=innerRadius+30||outerRadius>600||hubRadius<4||hubRadius>18||
  maxCoreConnectorDistance<0||!Number.isInteger(radialCount)||radialCount<4||radialCount>12||
  !Number.isInteger(ringSegments)||ringSegments<radialCount*2||ringSegments>96||ringSegments%radialCount!==0||
  !Number.isInteger(radialSegments)||radialSegments<4||radialSegments>32||
  !Number.isInteger(hubSegments)||hubSegments<6||hubSegments>16||
  !Array.isArray(existingPaths))throw new RangeError('Regional road network settings are invalid');
 const identity=hash(mapId,seed),rotation=unit(identity)*TAU/radialCount;
 const destinationProfile=getOpenWorldDestinationProfile(mapId);
 const distinctTopology=createDestinationRoadTopology({topology:destinationProfile.topology,seed:identity});
 if(distinctTopology){
  const totalLength=distinctTopology.totalLength;
  return Object.freeze({mapId,seed:identity,topology:distinctTopology.topology,paths:distinctTopology.paths,pathCount:distinctTopology.pathCount,
   arterialCount:distinctTopology.paths.filter(p=>p.kind.includes('highway')||p.kind.includes('spine')||p.kind.includes('switchback')||p.kind.includes('parkway')).length,
   feederCount:distinctTopology.paths.filter(p=>p.kind.includes('connector')||p.kind.includes('access')).length,
   totalLength,bounds:distinctTopology.bounds,innerNodes:Object.freeze([]),outerNodes:Object.freeze([]),outerRadius:Math.max(Math.abs(distinctTopology.bounds.minX),Math.abs(distinctTopology.bounds.maxX),Math.abs(distinctTopology.bounds.minZ),Math.abs(distinctTopology.bounds.maxZ))});
 }
 const inner=Array.from({length:radialCount},(_,i)=>ringPoint(rotation+i/radialCount*TAU,innerRadius,identity,.2));
 const outer=Array.from({length:radialCount},(_,i)=>ringPoint(rotation+i/radialCount*TAU,outerRadius,identity,1.1));
 const paths=[];
 const add=(points,width,kind,closed=false)=>{
  if(!Array.isArray(points)||points.length<2||points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.z)))return;
  paths.push(Object.freeze({points:Object.freeze(points),width,kind,closed}));
 };
 add(closedRing(inner,ringSegments/radialCount),10.8,'distributor',true);
 add(closedRing(outer,ringSegments/radialCount),13.2,'regional-loop',true);
 for(let i=0;i<radialCount;i++){
  const angle=rotation+i/radialCount*TAU,a=inner[i],b=outer[i];
  const lateral=(unit(hash(i,identity))-.5)*14;
  const mid=point((a.x+b.x)*.5-Math.sin(angle)*lateral,(a.z+b.z)*.5+Math.cos(angle)*lateral);
  add(sampleQuadratic(a,mid,b,radialSegments),12.4,'arterial');
  add(roundedHub(b,angle,hubRadius,hubSegments),8.4,'local-access',true);
 }
 // Snap the existing destination street network into the regional distributor.
 const endpoints=uniqueCoreEndpoints(existingPaths),used=new Set();
 for(let i=0;i<inner.length;i++){
  const node=inner[i];let nearest=null,best=Infinity;
  for(const endpoint of endpoints){
   const key=endpointKey(endpoint);if(used.has(key))continue;
   const d=distance(node,endpoint);if(d<best){best=d;nearest=endpoint;}
  }
  if(!nearest||best<2||best>maxCoreConnectorDistance)continue;
  used.add(endpointKey(nearest));
  const dx=nearest.x-node.x,dz=nearest.z-node.z;
  const bend=(unit(hash(mapId+':feeder:'+i,identity))-.5)*Math.min(12,best*.22);
  const control=point((node.x+nearest.x)*.5-dz/best*bend,(node.z+nearest.z)*.5+dx/best*bend);
  add(sampleQuadratic(node,control,nearest,Math.max(4,Math.ceil(best/7))),9.2,'feeder');
 }
 const totalLength=paths.reduce((sum,path)=>{
  let length=0;for(let i=1;i<path.points.length;i++)length+=distance(path.points[i-1],path.points[i]);return sum+length;
 },0);
 const bounds=paths.flatMap(path=>path.points).reduce((b,p)=>({
  minX:Math.min(b.minX,p.x),maxX:Math.max(b.maxX,p.x),
  minZ:Math.min(b.minZ,p.z),maxZ:Math.max(b.maxZ,p.z)
 }),{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity});
 return Object.freeze({
  mapId,seed:identity,paths:Object.freeze(paths),pathCount:paths.length,
  arterialCount:paths.filter(p=>p.kind==='arterial').length,
  feederCount:paths.filter(p=>p.kind==='feeder').length,
  totalLength,bounds,innerNodes:Object.freeze(inner),outerNodes:Object.freeze(outer),
  outerRadius
 });
}
