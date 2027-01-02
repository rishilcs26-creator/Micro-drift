const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
export function collectRearMirrorContacts({playerX=0,playerZ=0,playerVx=0,playerVz=0,yaw=0,rivals=[],traffic=[],maxDistance=110}={}){
 const angle=finite(yaw),fx=Math.sin(angle),fz=Math.cos(angle),rx=Math.cos(angle),rz=-Math.sin(angle);
 const px=finite(playerX),pz=finite(playerZ),pvx=finite(playerVx),pvz=finite(playerVz),range=Math.max(1,finite(maxDistance,110));
 const contacts=[];
 const add=(items,label,accent,read)=>{
  for(const item of items??[]){
   const sample=read(item),x=finite(sample?.x,NaN),z=finite(sample?.z,NaN);
   if(!Number.isFinite(x)||!Number.isFinite(z))continue;
   const dx=x-px,dz=z-pz,behind=dx*fx+dz*fz,lateral=dx*rx+dz*rz;
   if(behind>=-.5||behind<=-range)continue;
   const vx=finite(sample?.vx,NaN),vz=finite(sample?.vz,NaN);
   const hasVelocity=Number.isFinite(vx)&&Number.isFinite(vz);
   const closingSpeed=hasVelocity?Math.max(0,(vx-pvx)*fx+(vz-pvz)*fz):null;
   contacts.push({behind,lateral,label,accent,closingSpeed,closing:closingSpeed!==null&&closingSpeed>1.4});
  }
 };
 add(rivals,'RIVAL','#ef5942',r=>({x:r?.engine?.x,z:r?.engine?.z,vx:r?.engine?.vx,vz:r?.engine?.vz}));
 add(traffic,'TRAFFIC','#f5c16c',t=>t);
 return contacts.sort((a,b)=>a.behind-b.behind);
}
