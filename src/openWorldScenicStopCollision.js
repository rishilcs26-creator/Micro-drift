// Horizontal vehicle collision proxies for the guardrails and sign posts at scenic pull-offs.
const finite=Number.isFinite;
export function createOpenWorldScenicStopColliders(stops,{railRadius=.12,postRadius=.14,maxStops=24}={}){
 if(!Array.isArray(stops))throw new TypeError('Scenic stop plan must be an array');
 if(![railRadius,postRadius].every(finite)||railRadius<=0||postRadius<=0||!Number.isInteger(maxStops)||maxStops<0||maxStops>24)throw new RangeError('Scenic stop collision settings are invalid');
 const segments=[],circles=[];
 for(const stop of stops.slice(0,maxStops)){
  if(!stop||![stop.x,stop.z,stop.yaw,stop.length,stop.width].every(finite)||stop.length<2||stop.width<=0)continue;
  const halfLength=(stop.length-.8)*.5;
  const dx=Math.sin(stop.yaw)*halfLength,dz=Math.cos(stop.yaw)*halfLength;
  for(const side of [-1,1]){
   const lateral=side*(stop.width*.5+.55);
   const cx=stop.x-Math.sin(stop.yaw)*lateral,cz=stop.z+Math.cos(stop.yaw)*lateral;
   segments.push(Object.freeze({x1:cx-dx,z1:cz-dz,x2:cx+dx,z2:cz+dz,radius:railRadius,kind:'scenic-stop-guardrail'}));
   for(const along of [-.42,0,.42]){
    circles.push(Object.freeze({x:cx+Math.sin(stop.yaw)*stop.length*along,z:cz+Math.cos(stop.yaw)*stop.length*along,radius:postRadius,kind:'scenic-stop-rail-post'}));
   }
  }
  const signAlong=stop.length*.34;
  circles.push(Object.freeze({x:stop.x+Math.sin(stop.yaw)*signAlong,z:stop.z+Math.cos(stop.yaw)*signAlong,radius:postRadius,kind:'scenic-stop-sign-post'}));
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze(circles)});
}
