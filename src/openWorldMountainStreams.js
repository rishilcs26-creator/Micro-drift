// Trace mountain streams through low terrain corridors and direct animated currents downhill.
const wrap=(v,n)=>(v%n+n)%n;
export function createMountainStreamPlan({terrain=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,streamCount=4,width=5.2,waterLift=.32,seed=1}={}){
 if(!Array.isArray(terrain)||!terrain.length||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||outerRadius<=innerRadius||!Number.isInteger(angularSegments)||angularSegments<16||!Number.isInteger(radialSegments)||radialSegments<2||!Number.isInteger(streamCount)||streamCount<1||streamCount>6||![width,waterLift,seed].every(Number.isFinite)||width<1||width>12||waterLift<0||waterLift>2)throw new RangeError('Mountain stream settings are invalid');
 const stride=angularSegments+1,expected=(radialSegments+1)*stride*3;
 if(terrain.length!==expected||!terrain.every(Number.isFinite))throw new RangeError('Mountain stream terrain grid is invalid');
 const vertex=(r,a)=>{const i=(r*stride+wrap(a,angularSegments))*3;return{x:terrain[i],y:terrain[i+1],z:terrain[i+2]};};
 const candidates=[];
 for(let a=0;a<angularSegments;a+=2){let total=0;for(let r=1;r<radialSegments;r++)total+=vertex(r,a).y;candidates.push({a,mean:total/(radialSegments-1)});}
 candidates.sort((a,b)=>a.mean-b.mean);
 const starts=[];
 for(const candidate of candidates){if(starts.every(a=>Math.min(Math.abs(a-candidate.a),angularSegments-Math.abs(a-candidate.a))>angularSegments/(streamCount*1.65)))starts.push(candidate.a);if(starts.length===streamCount)break;}
 const paths=starts.map((start,index)=>{
  let previous=start;const points=[];
  for(let r=0;r<=radialSegments;r++){let best=previous,bestScore=Infinity;for(let d=-7;d<=7;d++){const a=wrap(previous+d,angularSegments),p=vertex(r,a),score=p.y+Math.abs(d)*.92;if(score<bestScore){bestScore=score;best=a;}}previous=best;const p=vertex(r,best);points.push(Object.freeze({x:p.x,y:p.y+waterLift,z:p.z}));}
  const flowDirection=points[0].y>=points[points.length-1].y?1:-1;
  return Object.freeze({id:index,points:Object.freeze(points),width,flowDirection,netDrop:Math.abs(points[0].y-points[points.length-1].y)});
 });
 const positions=[],indices=[],flowDirections=[];
 for(const path of paths){const base=positions.length/3,points=path.points;for(let i=0;i<points.length;i++){
  const p=points[i],before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1;
  const flowX=dx/len*path.flowDirection,flowZ=dz/len*path.flowDirection,nx=-dz/len,nz=dx/len,fade=Math.min(1,.35+i*.16,.35+(points.length-1-i)*.16),half=width*.5*fade;
  positions.push(p.x+nx*half,p.y,p.z+nz*half,p.x-nx*half,p.y,p.z-nz*half);flowDirections.push(flowX,flowZ,flowX,flowZ);
  if(i>0){const q=base+i*2;indices.push(q-2,q-1,q,q-1,q+1,q);}
 }}
 return Object.freeze({paths:Object.freeze(paths),positions:Object.freeze(positions),indices:Object.freeze(indices),flowDirections:Object.freeze(flowDirections),streamCount:paths.length,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
export function auditMountainStreamFlow(paths,{maxUphillGrade=.08,minNetDrop=.01,fallThreshold=4.5}={}){
 if(!Array.isArray(paths)||![maxUphillGrade,minNetDrop,fallThreshold].every(Number.isFinite)||maxUphillGrade<0||minNetDrop<0||fallThreshold<0)throw new RangeError('Mountain stream flow audit settings are invalid');
 const results=[];let segmentCount=0,uphillSegmentCount=0,waterfallCandidates=0,maxUphillGradeMeasured=0,violationCount=0;
 for(let pathIndex=0;pathIndex<paths.length;pathIndex++){
  const path=paths[pathIndex],points=path?.points;if(!Array.isArray(points)||points.length<2||!points.every(p=>p&&[p.x,p.y,p.z].every(Number.isFinite)))continue;
  const flowDirection=path.flowDirection===-1?-1:path.flowDirection===1?1:(points[0].y>=points.at(-1).y?1:-1);
  let length=0,uphill=0,downhill=0,maxGrade=0,falls=0,worst=null;
  for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],run=Math.hypot(b.x-a.x,b.z-a.z);if(run<1e-6)continue;
   const alongDrop=(a.y-b.y)*flowDirection,grade=alongDrop<0?-alongDrop/run:0;length+=run;segmentCount++;
   if(alongDrop<-.001){uphill++;uphillSegmentCount++;if(grade>maxGrade){maxGrade=grade;worst={segmentIndex:i,grade,from:{x:a.x,y:a.y,z:a.z},to:{x:b.x,y:b.y,z:b.z}};}}else downhill++;
   if(Math.abs(b.y-a.y)>=fallThreshold)falls++;
  }
  const netDrop=(points[0].y-points.at(-1).y)*flowDirection,hasDownhillOutlet=netDrop>=minNetDrop;
  if(!hasDownhillOutlet||maxGrade>maxUphillGrade)violationCount++;
  maxUphillGradeMeasured=Math.max(maxUphillGradeMeasured,maxGrade);waterfallCandidates+=falls;
  results.push(Object.freeze({pathId:path.id??pathIndex,flowDirection,length,netDrop,hasDownhillOutlet,segmentCount:uphill+downhill,uphillSegmentCount:uphill,downhillSegmentCount:downhill,maxUphillGrade:maxGrade,waterfallCandidates:falls,worstUphillSegment:worst}));
 }
 return Object.freeze({pathCount:results.length,segmentCount,uphillSegmentCount,downhillSegmentCount:segmentCount-uphillSegmentCount,waterfallCandidates,maxUphillGrade:maxUphillGradeMeasured,violationCount,paths:Object.freeze(results)});
}
