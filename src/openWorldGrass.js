// Deterministic low roadside grass placement for full-scale free drive.
// Clumps remain outside the drivable corridor and destination districts.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
function roadClearance(x,z,roads){
 let best=Infinity;
 for(const road of roads){
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite))continue;
  const dx=Math.sin(road.yaw)*road.length/2,dz=Math.cos(road.yaw)*road.length/2;
  const ax=road.x-dx,az=road.z-dz,bx=road.x+dx,bz=road.z+dz,vx=bx-ax,vz=bz-az,l2=vx*vx+vz*vz;
  const t=l2?clamp(((x-ax)*vx+(z-az)*vz)/l2,0,1):0;
  best=Math.min(best,Math.hypot(x-ax-vx*t,z-az-vz*t)-road.width/2);
 }
 return best;
}
export function createOpenWorldGrassPlan({roads=[],districts=[],seed=1,maxCount=720,extent=540,minSpacing=2.4}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Grass roads and districts must be arrays');
 if(!Number.isInteger(maxCount)||maxCount<0||maxCount>1600)throw new RangeError('Grass count must be between 0 and 1600');
 if(!Number.isFinite(seed)||!Number.isFinite(extent)||extent<100||!Number.isFinite(minSpacing)||minSpacing<1)throw new RangeError('Grass placement bounds are invalid');
 const candidates=[];
 roads.forEach((road,index)=>{
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<18||road.width<3)return;
  const steps=Math.max(2,Math.ceil(road.length/19));
  for(let step=1;step<steps;step++)for(const side of [-1,1]){
   const h=hash(index*31+step,side*17,seed),t=step/steps+(unit(h)-.5)*.018;
   const along=road.length*(t-.5),offset=road.width/2+2.8+unit(h^0x9e3779b9)*7.2;
   const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*side*offset;
   const z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*side*offset;
   if(Math.hypot(x,z)<48||Math.abs(x)>extent||Math.abs(z)>extent)continue;
   if(roadClearance(x,z,roads)<1.25)continue;
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+8))continue;
   candidates.push({x,z,scale:.72+unit(h^0x85ebca6b)*.72,rotation:unit(h^0xc2b2ae35)*Math.PI*2,variant:h%3,rank:h});
  }
 });
 candidates.sort((a,b)=>a.rank-b.rank);
 const grass=[];
 for(const item of candidates){
  if(grass.every(other=>Math.hypot(item.x-other.x,item.z-other.z)>=minSpacing))grass.push(Object.freeze({x:item.x,z:item.z,scale:item.scale,rotation:item.rotation,variant:item.variant}));
  if(grass.length>=maxCount)break;
 }
 return Object.freeze({grass:Object.freeze(grass),count:grass.length});
}
