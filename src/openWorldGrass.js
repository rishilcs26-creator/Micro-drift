// Deterministic low roadside grass placement for full-scale free drive.
// Clumps remain outside the drivable corridor and destination districts.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
export function createOpenWorldGrassPlan({roads=[],districts=[],seed=1,maxCount=6000,extent=4300,minSpacing=2.4}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Grass roads and districts must be arrays');
 if(!Number.isInteger(maxCount)||maxCount<0||maxCount>8000)throw new RangeError('Grass count must be between 0 and 8000');
 if(!Number.isFinite(seed)||!Number.isFinite(extent)||extent<100||!Number.isFinite(minSpacing)||minSpacing<1)throw new RangeError('Grass placement bounds are invalid');
 const candidates=[],roadIndex=createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 roads.forEach((road,index)=>{
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<18||road.width<3)return;
  const steps=Math.max(2,Math.ceil(road.length/19));
  for(let step=1;step<steps;step++)for(const side of [-1,1]){
   const h=hash(index*31+step,side*17,seed),t=step/steps+(unit(h)-.5)*.018;
   const along=road.length*(t-.5),offset=road.width/2+2.8+unit(h^0x9e3779b9)*7.2;
   const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*side*offset;
   const z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*side*offset;
   if(Math.hypot(x,z)<48||Math.abs(x)>extent||Math.abs(z)>extent)continue;
   if(!roadIndex.isClear(x,z,1.25))continue;
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+8))continue;
   candidates.push({x,z,scale:.72+unit(h^0x85ebca6b)*.72,rotation:unit(h^0xc2b2ae35)*Math.PI*2,variant:h%3,rank:h});
  }
 });
 candidates.sort((a,b)=>a.rank-b.rank);
 const grass=[],cells=new Map(),cellSize=minSpacing;
 for(const item of candidates){
  const cx=Math.floor(item.x/cellSize),cz=Math.floor(item.z/cellSize);let clear=true;
  for(let dz=-1;dz<=1&&clear;dz++)for(let dx=-1;dx<=1&&clear;dx++)for(const other of cells.get((cx+dx)+','+(cz+dz))||[])if(Math.hypot(item.x-other.x,item.z-other.z)<minSpacing){clear=false;break;}
  if(!clear)continue;
  const tuft=Object.freeze({x:item.x,z:item.z,scale:item.scale,rotation:item.rotation,variant:item.variant});grass.push(tuft);
  const key=cx+','+cz;let bucket=cells.get(key);if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(tuft);
  if(grass.length>=maxCount)break;
 }
 return Object.freeze({grass:Object.freeze(grass),count:grass.length});
}
