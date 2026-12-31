// Authoritative drivable connectors from remote scenic trails into lookout pull-offs.
const finite=Number.isFinite;
export function createOpenWorldRemoteLookoutAccessRoutes({stops=[],width=5.8,maxRoutes=8}={}){
 if(!Array.isArray(stops))throw new TypeError('Remote lookout stops must be an array');
 if(!finite(width)||width<4.5||width>8||!Number.isInteger(maxRoutes)||maxRoutes<0||maxRoutes>8)throw new RangeError('Remote lookout access route settings are invalid');
 const routes=[],seen=new Set();
 for(const stop of stops){
  if(!stop||stop.kind!=='remote-lookout')continue;
  if(routes.length>=maxRoutes)break;
  if(![stop.x,stop.z,stop.trailX,stop.trailZ,stop.trailWidth,stop.width,stop.accessGap,stop.remoteTrailIndex].every(finite)||stop.trailWidth<=0||stop.width<=0||stop.accessGap<0||stop.accessGap>30||!Number.isInteger(stop.remoteTrailIndex)||stop.remoteTrailIndex<0||stop.remoteTrailIndex>7)throw new RangeError('Remote lookout access route geometry is invalid');
  if(seen.has(stop.remoteTrailIndex))throw new RangeError('Remote lookout access route indices must be unique');
  const length=Math.hypot(stop.x-stop.trailX,stop.z-stop.trailZ);
  if(length<stop.trailWidth*.5+stop.width*.5-1||length>stop.trailWidth*.5+stop.width*.5+stop.accessGap+1)throw new RangeError('Remote lookout access route does not meet its trail/deck geometry');
  seen.add(stop.remoteTrailIndex);
  routes.push(Object.freeze({
   kind:'remote-lookout-access',width,closed:false,
   points:Object.freeze([Object.freeze([stop.trailX,stop.trailZ]),Object.freeze([stop.x,stop.z])]),
   remoteTrailIndex:stop.remoteTrailIndex,remoteTrailName:stop.remoteTrailName
  }));
 }
 if(routes.length!==Math.min(maxRoutes,stops.filter(stop=>stop?.kind==='remote-lookout').length))throw new RangeError('Remote lookout access route plan is incomplete');
 return Object.freeze({routes:Object.freeze(routes),count:routes.length,width});
}
