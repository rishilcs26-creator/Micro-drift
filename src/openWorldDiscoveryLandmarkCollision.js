// Oriented footprint collision boundaries for the low plinths of roadside discovery landmarks.
const finite=Number.isFinite;
export function createOpenWorldDiscoveryLandmarkColliders(plan,{halfLength=2.1,halfWidth=1.9,radius=.18,maxSites=12}={}){
 if(!plan||!Array.isArray(plan.sites))throw new TypeError('Discovery landmark plan is required');
 if(![halfLength,halfWidth,radius].every(finite)||halfLength<=0||halfWidth<=0||radius<=0||!Number.isInteger(maxSites)||maxSites<0||maxSites>32)throw new RangeError('Discovery landmark collision settings are invalid');
 const segments=[];
 for(const site of plan.sites.slice(0,maxSites)){
  if(!site||![site.x,site.z,site.yaw].every(finite))continue;
  const fx=Math.sin(site.yaw),fz=Math.cos(site.yaw),rx=Math.cos(site.yaw),rz=-Math.sin(site.yaw);
  const corners=[];
  for(const along of [-halfLength,halfLength])for(const side of [-halfWidth,halfWidth])corners.push({x:site.x+fx*along+rx*side,z:site.z+fz*along+rz*side});
  const order=[0,1,3,2];
  for(let i=0;i<4;i++){
   const a=corners[order[i]],b=corners[order[(i+1)%4]];
   segments.push(Object.freeze({x1:a.x,z1:a.z,x2:b.x,z2:b.z,radius,kind:'discovery-landmark-plinth'}));
  }
 }
 return Object.freeze({segments:Object.freeze(segments),circles:Object.freeze([])});
}
