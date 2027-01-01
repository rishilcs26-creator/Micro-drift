// Deterministic, slope-aware roadside meadow placement for full-scale free drive.
// Smooth world-space patch fields create natural clumps; road and district masks remain authoritative.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
function patchDensity(x,z,seed){
 const gx=x/32,gz=z/32,ix=Math.floor(gx),iz=Math.floor(gz),tx=smooth(gx-ix),tz=smooth(gz-iz);
 const a=unit(hash(ix,iz,seed)),b=unit(hash(ix+1,iz,seed)),c=unit(hash(ix,iz+1,seed)),d=unit(hash(ix+1,iz+1,seed));
 return (a+(b-a)*tx)*(1-tz)+(c+(d-c)*tx)*tz;
}
function sampleTerrainSurface(terrainHeightAt,x,z,maxSlope){
 if(!terrainHeightAt)return{normalX:0,normalY:1,normalZ:0};
 const step=3.5,east=terrainHeightAt(x+step,z),west=terrainHeightAt(x-step,z),north=terrainHeightAt(x,z+step),south=terrainHeightAt(x,z-step);
 if(![east,west,north,south].every(Number.isFinite))return null;
 const dx=(east-west)/(step*2),dz=(north-south)/(step*2),slope=Math.hypot(dx,dz),length=Math.hypot(dx,1,dz)||1;
 if(slope>maxSlope)return null;
 return{normalX:-dx/length,normalY:1/length,normalZ:-dz/length};
}
export function createOpenWorldGrassPlan({
 roads=[],districts=[],seed=1,maxCount=6000,extent=4300,minSpacing=2.4,
 terrainHeightAt=null,maxSlope=.72
}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Grass roads and districts must be arrays');
 if(!Number.isInteger(maxCount)||maxCount<0||maxCount>8000)throw new RangeError('Grass count must be between 0 and 8000');
 if(!Number.isFinite(seed)||!Number.isFinite(extent)||extent<100||!Number.isFinite(minSpacing)||minSpacing<1||
  !Number.isFinite(maxSlope)||maxSlope<0||maxSlope>2||
  (terrainHeightAt!==null&&typeof terrainHeightAt!=='function'))throw new RangeError('Grass placement bounds are invalid');
 const candidates=[],roadIndex=createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});
 roads.forEach((road,index)=>{
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<18||road.width<3)return;
  const steps=Math.max(2,Math.ceil(road.length/12));
  for(let step=1;step<steps;step++)for(const side of [-1,1])for(let sample=0;sample<2;sample++){
   const h=hash(index*31+step*7+sample,side*17+sample*43,seed);
   const t=step/steps+(unit(h)-.5)*.72/steps;
   const along=road.length*(t-.5),offset=road.width/2+2.8+unit(h^0x9e3779b9)*7.2;
   const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*side*offset;
   const z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*side*offset;
   if(Math.hypot(x,z)<48||Math.abs(x)>extent||Math.abs(z)>extent)continue;
   if(!roadIndex.isClear(x,z,1.25))continue;
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+8))continue;
   if(patchDensity(x,z,seed^0x6d2b79f5)<.24)continue;
   const surface=sampleTerrainSurface(terrainHeightAt,x,z,maxSlope);if(!surface)continue;
   candidates.push({x,z,...surface,scale:.72+unit(h^0x85ebca6b)*.72,rotation:unit(h^0xc2b2ae35)*Math.PI*2,variant:h%3,rank:h});
  }
 });
 candidates.sort((a,b)=>a.rank-b.rank);
 const grass=[],cells=new Map(),cellSize=minSpacing;
 for(const item of candidates){
  const cx=Math.floor(item.x/cellSize),cz=Math.floor(item.z/cellSize);let clear=true;
  for(let dz=-1;dz<=1&&clear;dz++)for(let dx=-1;dx<=1&&clear;dx++)for(const other of cells.get((cx+dx)+','+(cz+dz))||[])if(Math.hypot(item.x-other.x,item.z-other.z)<minSpacing){clear=false;break;}
  if(!clear)continue;
  const tuft=Object.freeze({x:item.x,z:item.z,normalX:item.normalX,normalY:item.normalY,normalZ:item.normalZ,scale:item.scale,rotation:item.rotation,variant:item.variant});grass.push(tuft);
  const key=cx+','+cz;let bucket=cells.get(key);if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(tuft);
  if(grass.length>=maxCount)break;
 }
 return Object.freeze({grass:Object.freeze(grass),count:grass.length});
}
