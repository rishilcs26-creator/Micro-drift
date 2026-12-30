// Route mountain streams from high source vertices to a real downhill edge outlet.
// The radial heightfield has low outer and inner boundaries; tracing all the way
// from one boundary to the other creates a false zero-drop path with uphill reversals.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
const wrap=(v,n)=>(v%n+n)%n;
const circularDistance=(a,b,n)=>Math.min(Math.abs(a-b),n-Math.abs(a-b));
export function createMountainStreamPlan({terrain=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,streamCount=4,width=5.2,waterLift=.32,seed=1,roads=[],roadClearance=12,roadIndex=null}={}){
 if(!Array.isArray(terrain)||!terrain.length||!Array.isArray(roads)||!Number.isFinite(roadClearance)||roadClearance<0||roadClearance>64||(roadIndex&&typeof roadIndex.isClear!=='function')||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||outerRadius<=innerRadius||!Number.isInteger(angularSegments)||angularSegments<16||!Number.isInteger(radialSegments)||radialSegments<2||!Number.isInteger(streamCount)||streamCount<1||streamCount>6||![width,waterLift,seed].every(Number.isFinite)||width<1||width>12||waterLift<0||waterLift>2)throw new RangeError('Mountain stream settings are invalid');
 const stride=angularSegments+1,expected=(radialSegments+1)*stride*3;
 if(terrain.length!==expected||!terrain.every(Number.isFinite))throw new RangeError('Mountain stream terrain grid is invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain stream road descriptors are invalid');
 const roadSafetyIndex=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 const vertex=(r,a)=>{const i=(r*stride+wrap(a,angularSegments))*3;return{x:terrain[i],y:terrain[i+1],z:terrain[i+2],r,a:wrap(a,angularSegments)};};
 const sectorWidth=angularSegments/streamCount,sectorHalf=sectorWidth*.5-1;
 const paths=[];
 for(let streamIndex=0;streamIndex<streamCount;streamIndex++){
  const sectorCenter=wrap(Math.floor((streamIndex+.5)*sectorWidth+seed*7),angularSegments);
  const inSector=a=>circularDistance(a,sectorCenter,angularSegments)<=sectorHalf;
  let best=null;
  for(const maxTurn of [4,8,14]){
   const solve=(r,a,direction,memo)=>{
    if(r===0||r===radialSegments)return {nodes:[vertex(r,a)],maxGrade:0,turnCost:0};
    const key=r+':'+a;if(memo.has(key))return memo.get(key);
    const current=vertex(r,a),nextR=r+direction,candidates=[];
    for(let da=-maxTurn;da<=maxTurn;da++){
     const nextA=wrap(a+da,angularSegments);if(!inSector(nextA))continue;
     const next=vertex(nextR,nextA),drop=current.y-next.y,run=Math.hypot(next.x-current.x,next.z-current.z);
     if(drop<=1e-4||run<1e-4)continue;
     candidates.push({nextA,next,grade:drop/run,turn:Math.abs(da)});
    }
    candidates.sort((a,b)=>a.grade-b.grade||a.turn-b.turn||a.next.y-b.next.y);
    let chosen=null;
    for(const candidate of candidates){
     const tail=solve(nextR,candidate.nextA,direction,memo);if(!tail)continue;
     const maxGrade=Math.max(candidate.grade,tail.maxGrade),turnCost=tail.turnCost+candidate.turn,score=maxGrade*100+turnCost*.001;
     if(!chosen||score<chosen.score||score===chosen.score&&tail.nodes.length>chosen.nodes.length)chosen={nodes:[current,...tail.nodes],maxGrade,turnCost,score};
    }
    memo.set(key,chosen);return chosen;
   };
   for(const direction of [-1,1]){
    const memo=new Map(),candidates=[];
    for(let r=1;r<radialSegments;r++)for(let a=0;a<angularSegments;a++)if(inSector(a))candidates.push(vertex(r,a));
    candidates.sort((a,b)=>b.y-a.y||a.r-b.r||a.a-b.a);
    for(const source of candidates){
     const route=solve(source.r,source.a,direction,memo);if(!route||route.nodes.length<Math.max(3,Math.ceil(radialSegments*.3)))continue;
     const netDrop=source.y-route.nodes.at(-1).y;if(netDrop<=.01)continue;
     const score=route.maxGrade*100+route.turnCost*.001-route.nodes.length*.015-netDrop*.0001;
     if(!best||score<best.score)best={...route,score,source,netDrop};
    }
   }
   if(best&&best.maxGrade<=.35)break;
  }
  if(!best){
   // Do not render a guessed outlet. A missing downhill route is an audit failure.
   paths.push(Object.freeze({id:streamIndex,points:Object.freeze([]),width,flowDirection:1,netDrop:0,hasDownhillOutlet:false,unrouted:true,source:null,outlet:null}));
   continue;
  }
  const points=best.nodes.map(p=>Object.freeze({x:p.x,y:p.y+waterLift,z:p.z})),source=points[0],outlet=points.at(-1);
  paths.push(Object.freeze({id:streamIndex,points:Object.freeze(points),width,flowDirection:1,netDrop:source.y-outlet.y,hasDownhillOutlet:source.y-outlet.y>.01,unrouted:false,source:Object.freeze({x:source.x,y:source.y,z:source.z}),outlet:Object.freeze({x:outlet.x,y:outlet.y,z:outlet.z}),maxDownhillGrade:best.maxGrade}));
 }
 const positions=[],indices=[],flowDirections=[];
 for(const path of paths){const base=positions.length/3,points=path.points;for(let i=0;i<points.length;i++){
  const p=points[i],before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1;
  const flowX=dx/len,flowZ=dz/len,nx=-dz/len,nz=dx/len,fade=Math.min(1,.35+i*.16,.35+(points.length-1-i)*.16),half=width*.5*fade;
  positions.push(p.x+nx*half,p.y,p.z+nz*half,p.x-nx*half,p.y,p.z-nz*half);flowDirections.push(flowX,flowZ,flowX,flowZ);
  if(i>0){const previous=points[i-1];let clear=true;for(let sample=0;sample<=4;sample++){const t=sample*.25,x=previous.x+(p.x-previous.x)*t,z=previous.z+(p.z-previous.z)*t;if(!roadSafetyIndex.isClear(x,z,roadClearance)){clear=false;break;}}if(clear){const q=base+i*2;indices.push(q-2,q-1,q,q-1,q+1,q);}}
 }}
 return Object.freeze({paths:Object.freeze(paths),positions:Object.freeze(positions),indices:Object.freeze(indices),flowDirections:Object.freeze(flowDirections),streamCount:paths.filter(path=>path.points.length>=2).length,unroutedCount:paths.filter(path=>path.unrouted).length,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
export function auditMountainStreamFlow(paths,{maxUphillGrade=.08,minNetDrop=.01,fallThreshold=4.5}={}){
 if(!Array.isArray(paths)||![maxUphillGrade,minNetDrop,fallThreshold].every(Number.isFinite)||maxUphillGrade<0||minNetDrop<0||fallThreshold<0)throw new RangeError('Mountain stream flow audit settings are invalid');
 const results=[];let segmentCount=0,uphillSegmentCount=0,waterfallCandidates=0,maxUphillGradeMeasured=0,violationCount=0;
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex],points=path?.points;if(!Array.isArray(points)||points.length<2||!points.every(p=>p&&[p.x,p.y,p.z].every(Number.isFinite))){violationCount++;results.push(Object.freeze({pathId:path?.id??pathIndex,flowDirection:1,length:0,netDrop:0,hasDownhillOutlet:false,segmentCount:0,uphillSegmentCount:0,downhillSegmentCount:0,maxUphillGrade:0,waterfallCandidates:0,worstUphillSegment:null,source:path?.source||null,outlet:path?.outlet||null,unrouted:true}));continue;}
  const flowDirection=path.flowDirection===-1?-1:path.flowDirection===1?1:(points[0].y>=points.at(-1).y?1:-1);
  let length=0,uphill=0,downhill=0,maxGrade=0,falls=0,worst=null;
  for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],run=Math.hypot(b.x-a.x,b.z-a.z);if(run<1e-6)continue;
   const alongDrop=(a.y-b.y)*flowDirection,grade=alongDrop<0?-alongDrop/run:0;length+=run;segmentCount++;
   if(alongDrop<-.001){uphill++;uphillSegmentCount++;if(grade>maxGrade){maxGrade=grade;worst={segmentIndex:i,grade,from:{x:a.x,y:a.y,z:a.z},to:{x:b.x,y:b.y,z:b.z}};}}else downhill++;
   if(alongDrop>=fallThreshold)falls++;
  }
  const netDrop=(points[0].y-points.at(-1).y)*flowDirection,hasDownhillOutlet=netDrop>=minNetDrop;
  if(!hasDownhillOutlet||maxGrade>maxUphillGrade)violationCount++;
  maxUphillGradeMeasured=Math.max(maxUphillGradeMeasured,maxGrade);waterfallCandidates+=falls;
  results.push(Object.freeze({pathId:path.id??pathIndex,flowDirection,length,netDrop,hasDownhillOutlet,segmentCount:uphill+downhill,uphillSegmentCount:uphill,downhillSegmentCount:downhill,maxUphillGrade:maxGrade,waterfallCandidates:falls,worstUphillSegment:worst,source:path.source||points[0],outlet:path.outlet||points.at(-1)}));
 }
 return Object.freeze({pathCount:paths.length,unroutedCount:results.filter(path=>path.unrouted).length,segmentCount,uphillSegmentCount,downhillSegmentCount:segmentCount-uphillSegmentCount,waterfallCandidates,maxUphillGrade:maxUphillGradeMeasured,violationCount,paths:Object.freeze(results)});
}
