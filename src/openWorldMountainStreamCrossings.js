// Stone arch culvert portals where a routed mountain stream crosses a road.
// The barrel is aligned with water flow; the arch opening spans the stream bed.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finitePoint=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
export function createMountainStreamCrossingPlan({
 paths=[],roads=[],maxCrossings=12,bankWidth=1.8,wallThickness=.72,innerRise=2.15,
 roadMargin=1.6,waterLift=.32,roadElevation=0,crownClearance=.22,waterClearance=.5,segments=16,maxParallelDot=.72,seed=1
}={}){
 if(!Array.isArray(paths)||!Array.isArray(roads)||!Number.isInteger(maxCrossings)||maxCrossings<0||maxCrossings>32||
  ![bankWidth,wallThickness,innerRise,roadMargin,waterLift,roadElevation,crownClearance,waterClearance,maxParallelDot,seed].every(Number.isFinite)||
  bankWidth<.5||bankWidth>5||wallThickness<.3||wallThickness>1.5||innerRise<1.2||innerRise>4||
  roadMargin<.5||roadMargin>4||waterLift<0||waterLift>2||crownClearance<.1||crownClearance>1||waterClearance<.2||waterClearance>1.5||maxParallelDot<.2||maxParallelDot>.95||
  !Number.isInteger(segments)||segments<8||segments>32)throw new RangeError('Mountain stream crossing settings are invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain stream crossing road descriptors are invalid');
 const candidates=[];
 for(let pi=0;pi<paths.length;pi++){
  const path=paths[pi];if(!path||!Number.isFinite(path.width)||path.width<=0||!Array.isArray(path.points)||path.points.length<3||!path.points.every(finitePoint))continue;
  for(let ri=0;ri<roads.length;ri++){
   const road=roads[ri],fx=Math.sin(road.yaw),fz=Math.cos(road.yaw),lx=Math.cos(road.yaw),lz=-Math.sin(road.yaw);
   let best=null;
   for(let si=0;si<path.points.length-1;si++){
    const a=path.points[si],b=path.points[si+1],dx=b.x-a.x,dz=b.z-a.z,run=Math.hypot(dx,dz);
    if(run<1e-4)continue;
    const parallel=Math.abs((dx/run)*fx+(dz/run)*fz);if(parallel>maxParallelDot)continue;
    const ca=(a.x-road.x)*lx+(a.z-road.z)*lz,cb=(b.x-road.x)*lx+(b.z-road.z)*lz;
    if(ca*cb>0||Math.abs(ca-cb)<1e-6)continue;
    const t=clamp(ca/(ca-cb),0,1),x=a.x+dx*t,z=a.z+dz*t,y=a.y+(b.y-a.y)*t;
    const along=(x-road.x)*fx+(z-road.z)*fz;
    if(Math.abs(along)>road.length*.5+path.width*.5+bankWidth)continue;
    const point={x,y,z},tangentLength=run;
    const tangent={x:dx/tangentLength,z:dz/tangentLength};
    const candidate={pathIndex:pi,roadIndex:ri,segmentIndex:si,x,y,z,tangent,roadForward:{x:fx,z:fz},roadLateral:{x:lx,z:lz},roadWidth:road.width,streamWidth:path.width,parallel};
    if(!best||Math.abs(along)<Math.abs(best.along))best={...candidate,along};
   }
   if(best)candidates.push(best);
  }
 }
 candidates.sort((a,b)=>a.pathIndex-b.pathIndex||a.roadIndex-b.roadIndex||a.segmentIndex-b.segmentIndex);
 const accepted=[];let rejectedClearanceCount=0;
 for(const c of candidates){
  if(accepted.length>=maxCrossings)break;
  if(c.y>roadElevation-crownClearance-wallThickness-waterClearance){rejectedClearanceCount++;continue;}
  if(accepted.some(p=>p.pathIndex===c.pathIndex&&Math.hypot(p.x-c.x,p.z-c.z)<28))continue;
  accepted.push(c);
 }
 const positions=[],indices=[],crossings=[];
 const pushQuad=(a,b,c,d)=>{const base=positions.length/3;positions.push(...a,...b,...c,...d);indices.push(base,base+1,base+2,base,base+2,base+3);};
 for(let ci=0;ci<accepted.length;ci++){
  const c=accepted[ci],halfInner=Math.max(c.streamWidth*.5+bankWidth,c.streamWidth*.9),halfOuter=halfInner+wallThickness;
  const innerRiseLocal=innerRise,outerRise=innerRise+wallThickness,baseY=roadElevation-crownClearance-outerRise;
  const halfBarrel=c.roadWidth*.5+roadMargin,baseVertex=positions.length/3;
  const ring=[];
  for(let j=0;j<=segments;j++){
   const angle=-Math.PI*.5+Math.PI*j/segments,s=Math.sin(angle),co=Math.cos(angle);
   const innerX=s*halfInner,outerX=s*halfOuter,innerY=baseY+innerRiseLocal*co,outerY=baseY+outerRise*co;
   const point=(horizontal,vertical,depth)=>[c.x+c.roadForward.x*horizontal+c.tangent.x*depth,vertical,c.z+c.roadForward.z*horizontal+c.tangent.z*depth];
   ring.push({
    outerNear:point(outerX,outerY,-halfBarrel),innerNear:point(innerX,innerY,-halfBarrel),
    outerFar:point(outerX,outerY,halfBarrel),innerFar:point(innerX,innerY,halfBarrel)
   });
  }
  for(let j=0;j<segments;j++){
   const a=ring[j],b=ring[j+1];
   pushQuad(a.outerNear,b.outerNear,b.innerNear,a.innerNear);
   pushQuad(b.outerFar,a.outerFar,a.innerFar,b.innerFar);
   pushQuad(a.outerNear,b.outerNear,b.outerFar,a.outerFar);
   pushQuad(b.innerNear,a.innerNear,a.innerFar,b.innerFar);
  }
  const first=ring[0],last=ring[segments];
  pushQuad(first.outerNear,first.innerNear,first.innerFar,first.outerFar);
  pushQuad(last.outerFar,last.innerFar,last.innerNear,last.outerNear);
  crossings.push(Object.freeze({id:ci,pathIndex:c.pathIndex,roadIndex:c.roadIndex,segmentIndex:c.segmentIndex,x:c.x,y:c.y,z:c.z,
   streamWidth:c.streamWidth,roadWidth:c.roadWidth,barrelLength:halfBarrel*2,innerRise:innerRiseLocal,outerHalfSpan:halfOuter,crownY:roadElevation-crownClearance,innerCrownY:roadElevation-crownClearance-wallThickness,waterSurfaceY:c.y,
   baseVertex,vertexCount:segments*16+8,parallel:c.parallel}));
 }
 return Object.freeze({positions:Object.freeze(positions),indices:Object.freeze(indices),crossings:Object.freeze(crossings),
  crossingCount:crossings.length,rejectedClearanceCount, candidateCount:candidates.length,vertexCount:positions.length/3,triangleCount:indices.length/3,segments});
}
