// Per-frame oriented collision rectangles for the ambient traffic vehicles.
const finite=Number.isFinite;
export function createOpenWorldTrafficColliders(samples,{halfLength=2.25,halfWidth=1.05,radius=.24,maxVehicles=10}={}){
 if(!Array.isArray(samples))throw new TypeError('Traffic samples must be an array');
 if(![halfLength,halfWidth,radius].every(finite)||halfLength<=0||halfWidth<=0||radius<=0||!Number.isInteger(maxVehicles)||maxVehicles<0||maxVehicles>16)throw new RangeError('Traffic collision settings are invalid');
 const segments=[];
 for(const vehicle of samples){
  if(segments.length>=maxVehicles*4)break;
  if(!vehicle||![vehicle.x,vehicle.z,vehicle.yaw].every(finite))continue;
  const fx=Math.sin(vehicle.yaw),fz=Math.cos(vehicle.yaw),rx=Math.cos(vehicle.yaw),rz=-Math.sin(vehicle.yaw);
  const corners=[];
  for(const along of [-halfLength,halfLength])for(const side of [-halfWidth,halfWidth])corners.push({x:vehicle.x+fx*along+rx*side,z:vehicle.z+fz*along+rz*side});
  const order=[0,1,3,2];
  for(let i=0;i<4;i++){
   const a=corners[order[i]],b=corners[order[(i+1)%4]];
   segments.push(Object.freeze({x1:a.x,z1:a.z,x2:b.x,z2:b.z,radius,kind:'ambient-traffic-body'}));
  }
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
