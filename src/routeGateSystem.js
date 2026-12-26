// Build 2.31: route-relative sector gates for kilometre-class circuits.
// Gates are scenery and ordered race markers; they never steer or move the player.
export function createRouteGatePlan(route,laneWidth=7,count=3){
 if(!Array.isArray(route)||route.length<3)throw new TypeError('A route gate plan needs at least three route points');
 if(!Number.isFinite(laneWidth)||laneWidth<=0)throw new RangeError('A positive lane width is required');
 if(!Number.isInteger(count)||count<1)throw new RangeError('Gate count must be a positive integer');
 const segments=route.map((a,i)=>{const b=route[(i+1)%route.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);return {a,dx,dz,length};}).filter(s=>s.length>1e-6);
 const total=segments.reduce((sum,s)=>sum+s.length,0);if(!Number.isFinite(total)||total<=0)throw new RangeError('Route length must be positive');
 const gates=[];
 for(let index=1;index<=count;index++){
  const distance=total*index/(count+1);let travelled=0,segment=segments[0];
  for(const candidate of segments){if(distance<=travelled+candidate.length){segment=candidate;break;}travelled+=candidate.length;}
  const t=Math.max(0,Math.min(1,(distance-travelled)/segment.length));
  gates.push(Object.freeze({sector:index,distanceMetres:distance,x:segment.a[0]+segment.dx*t,z:segment.a[1]+segment.dz*t,yaw:Math.atan2(segment.dx,segment.dz),laneWidth}));
 }
 return Object.freeze(gates);
}
export function advanceRouteGate(gates,progress,pose,radius=2.2){
 if(!Array.isArray(gates)||!Number.isInteger(progress)||progress<0||progress>gates.length||!pose||!Number.isFinite(pose.x)||!Number.isFinite(pose.z)||!Number.isFinite(radius)||radius<=0)return {progress:Math.max(0,Math.min(Array.isArray(gates)?gates.length:0,Number.isInteger(progress)?progress:0)),advanced:false};
 const gate=gates[progress];if(!gate||Math.hypot(pose.x-gate.x,pose.z-gate.z)>=radius)return {progress,advanced:false};
 return {progress:progress+1,advanced:true};
}
