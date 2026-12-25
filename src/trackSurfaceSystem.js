// Deterministic, visual-only road wear for the miniature rally worlds.
// Render descriptors only: no colliders, grip changes or gameplay side effects.
function hash(seed){let h=2166136261;for(let i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619);}return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
export function createTrackSurfaceDetails(map){
 const scuffs=[],edgeChips=[];
 for(let index=0;index<map.route.length;index++){
  const a=map.route[index],b=map.route[(index+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<4)continue;
  const yaw=Math.atan2(dx,dz),rand=hash(map.id+':'+index),count=Math.max(2,Math.floor(length/5.5));
  for(let i=0;i<count;i++){
   const along=-length*.44+(i+.5)*(length*.88/count)+(rand()-.5)*1.1,side=rand()<.5?-1:1,lateral=side*(.48+rand()*.34);
   const cx=(a[0]+b[0])*.5,cz=(a[1]+b[1])*.5;
   scuffs.push({x:cx+Math.sin(yaw)*along+Math.cos(yaw)*lateral,z:cz+Math.cos(yaw)*along-Math.sin(yaw)*lateral,yaw:yaw+(rand()-.5)*.035,width:.12+rand()*.2,length:.55+rand()*1.65});
   if(i%2===0){const edgeSide=rand()<.5?-1:1,offset=edgeSide*(map.laneWidth*.5-.12);edgeChips.push({x:cx+Math.sin(yaw)*along+Math.cos(yaw)*offset,z:cz+Math.cos(yaw)*along-Math.sin(yaw)*offset,yaw,width:.035+rand()*.055,length:.12+rand()*.28});}
  }
 }
 return {scuffs,edgeChips};
}
export function validateTrackSurfaceDetails(map,details){
 const inside=item=>{for(let i=0;i<map.route.length;i++){const a=map.route[i],b=map.route[(i+1)%map.route.length],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((item.x-a[0])*dx+(item.z-a[1])*dz)/Math.max(.001,l2)));if(Math.hypot(item.x-a[0]-dx*t,item.z-a[1]-dz*t)<=map.laneWidth*.5+.08)return true;}return false;};
 return details.scuffs.every(inside)&&details.edgeChips.every(inside)&&[...details.scuffs,...details.edgeChips].every(v=>[v.x,v.z,v.yaw,v.width,v.length].every(Number.isFinite));
}
