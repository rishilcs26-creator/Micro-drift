// Reflective edge posts dedicated to the eight remote scenic access trails.
const finite=Number.isFinite;
function samplePolyline(points,distance,cumulative){
 let segment=0;
 while(segment<cumulative.length-2&&cumulative[segment+1]<distance)segment++;
 const span=cumulative[segment+1]-cumulative[segment],t=span>1e-6?(distance-cumulative[segment])/span:0,a=points[segment],b=points[segment+1];
 const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
 if(length<1e-6)throw new RangeError('Remote trail reflector segment is degenerate');
 return {x:a[0]+dx*t,z:a[1]+dz*t,yaw:Math.atan2(dx,dz)};
}
export function createOpenWorldRemoteTrailReflectorPlan(ribbons,{spacing=48,edgeOffset=2.5,maxPosts=256,seed=1}={}){
 if(!Array.isArray(ribbons))throw new TypeError('Remote trail ribbons must be an array');
 if(!finite(spacing)||spacing<20||spacing>80||!finite(edgeOffset)||edgeOffset<1||edgeOffset>6||!Number.isInteger(maxPosts)||maxPosts<16||maxPosts>512||!Number.isInteger(seed))throw new RangeError('Remote trail reflector settings are invalid');
 const trails=ribbons.filter(path=>path&&path.kind==='remote-scenic-trail');
 if(trails.length!==8||trails.some(path=>!Array.isArray(path.points)||path.points.length<2||!finite(path.width)||path.width<=0||path.points.some(point=>!Array.isArray(point)||point.length<2||!point.every(finite))))throw new TypeError('Eight valid remote scenic trail ribbons are required');
 const perTrail=Math.max(2,Math.floor(maxPosts/8)),posts=[];
 for(let trailIndex=0;trailIndex<trails.length;trailIndex++){
  const trail=trails[trailIndex],cumulative=[0];
  for(let i=1;i<trail.points.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(trail.points[i][0]-trail.points[i-1][0],trail.points[i][1]-trail.points[i-1][1]));
  const total=cumulative[cumulative.length-1];
  if(total<70)throw new RangeError('Remote scenic trail is too short for reflective markers');
  const intervals=Math.max(1,Math.min(Math.floor(total/spacing),Math.floor(perTrail/2)-1));
  for(let i=0;i<=intervals;i++){
   const sample=samplePolyline(trail.points,total*i/intervals,cumulative);
   for(const side of [-1,1]){
    if(posts.length>=maxPosts)break;
    const lateral=side*(trail.width*.5+edgeOffset);
    posts.push(Object.freeze({x:sample.x+Math.cos(sample.yaw)*lateral,z:sample.z-Math.sin(sample.yaw)*lateral,yaw:sample.yaw,side,roadIndex:trailIndex,phase:(i+trailIndex+seed)%2,remoteTrailIndex:trailIndex}));
   }
  }
 }
 return Object.freeze({posts:Object.freeze(posts),count:posts.length,roadCount:trails.length,trailCount:trails.length});
}
