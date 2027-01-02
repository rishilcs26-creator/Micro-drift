const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
export function collectRearMirrorContacts({playerX=0,playerZ=0,yaw=0,rivals=[],traffic=[],maxDistance=110}={}){
 const fx=Math.sin(finite(yaw)),fz=Math.cos(finite(yaw)),rx=Math.cos(finite(yaw)),rz=-Math.sin(finite(yaw));
 const contacts=[];
 const add=(items,label,accent)=>{
  for(const item of items??[]){
   const x=finite(item?.x,NaN),z=finite(item?.z,NaN);
   if(!Number.isFinite(x)||!Number.isFinite(z))continue;
   const dx=x-finite(playerX),dz=z-finite(playerZ),behind=dx*fx+dz*fz,lateral=dx*rx+dz*rz;
   if(behind<-.5&&behind>-Math.max(1,finite(maxDistance,110)))contacts.push({behind,lateral,label,accent});
  }
 };
 add(rivals.map(r=>({x:r?.engine?.x,z:r?.engine?.z})),'RIVAL','#ef5942');
 add(traffic,'TRAFFIC','#f5c16c');
 return contacts.sort((a,b)=>a.behind-b.behind);
}
