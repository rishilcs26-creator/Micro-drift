// Ground-following visual aprons connect remote lookout decks to their access trails.
const finite=Number.isFinite;
export function createOpenWorldRemoteLookoutAccessPads({stops=[],width=7.2,overlap=1.2,maxPads=8}={}){
 if(!Array.isArray(stops))throw new TypeError('Remote lookout stops must be an array');
 if(![width,overlap].every(finite)||width<5||width>10||overlap<0||overlap>3||!Number.isInteger(maxPads)||maxPads<0||maxPads>8)throw new RangeError('Remote lookout access pad settings are invalid');
 const pads=[];
 for(const stop of stops){
  if(pads.length>=maxPads)break;
  if(!stop||stop.kind!=='remote-lookout')continue;
  if(![stop.x,stop.z,stop.yaw,stop.side,stop.trailX,stop.trailZ,stop.trailWidth,stop.accessGap].every(finite)||stop.trailWidth<=0||stop.accessGap<0||stop.accessGap>30)throw new RangeError('Remote lookout access geometry is invalid');
  const distance=stop.trailWidth*.5+stop.accessGap*.5;
  const x=stop.trailX+Math.cos(stop.yaw)*stop.side*distance;
  const z=stop.trailZ-Math.sin(stop.yaw)*stop.side*distance;
  pads.push(Object.freeze({x,z,yaw:stop.yaw+Math.PI*.5,length:stop.accessGap+overlap,width,segments:Math.max(1,Math.ceil((stop.accessGap+overlap)/8)),remoteTrailIndex:stop.remoteTrailIndex,remoteTrailName:stop.remoteTrailName}));
 }
 return Object.freeze({pads:Object.freeze(pads),count:pads.length});
}
