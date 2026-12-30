// Trace narrow mountain streams through low corridors in the generated terrain grid.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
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
 const paths=starts.map((start,index)=>{let previous=start;const points=[];for(let r=0;r<=radialSegments;r++){let best=previous,bestScore=Infinity;for(let d=-7;d<=7;d++){const a=wrap(previous+d,angularSegments),p=vertex(r,a),score=p.y+Math.abs(d)*.92;if(score<bestScore){bestScore=score;best=a;}}previous=best;const p=vertex(r,best);points.push(Object.freeze({x:p.x,y:p.y+waterLift,z:p.z}));}return Object.freeze({id:index,points:Object.freeze(points),width});});
 const positions=[],indices=[],flowDistances=[],sideCoordinates=[],flowEnergy=[];
 for(const path of paths){const base=positions.length/3,points=path.points;let distance=0,previousPoint=null;for(let i=0;i<points.length;i++){const p=points[i],before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len,fade=Math.min(1,.35+i*.16,.35+(points.length-1-i)*.16),half=width*.5*fade;if(previousPoint)distance+=Math.hypot(p.x-previousPoint.x,p.z-previousPoint.z);previousPoint=p;positions.push(p.x+nx*half,p.y,p.z+nz*half,p.x-nx*half,p.y,p.z-nz*half);flowDistances.push(distance,distance);sideCoordinates.push(-1,1);const previous=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)],grade=Math.abs(next.y-previous.y)/(Math.hypot(next.x-previous.x,next.z-previous.z)||1);const energy=clamp(.22+grade*2.4,.22,1.0);flowEnergy.push(energy,energy);if(i>0){const q=base+i*2;indices.push(q-2,q-1,q,q-1,q+1,q);}}}
 return Object.freeze({paths:Object.freeze(paths),positions:Object.freeze(positions),indices:Object.freeze(indices),flowDistances:Object.freeze(flowDistances),sideCoordinates:Object.freeze(sideCoordinates),flowEnergy:Object.freeze(flowEnergy),streamCount:paths.length,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
