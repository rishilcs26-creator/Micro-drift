// Full-region deterministic forest placement with bounded road-indexed queries.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const fade=t=>t*t*(3-2*t);
function valueNoise(x,z,seed){
 const ix=Math.floor(x),iz=Math.floor(z),tx=fade(x-ix),tz=fade(z-iz);
 const a=unit(hash(ix,iz,seed)),b=unit(hash(ix+1,iz,seed)),c=unit(hash(ix,iz+1,seed)),d=unit(hash(ix+1,iz+1,seed));
 const north=a+(b-a)*tx,south=c+(d-c)*tx;
 return north+(south-north)*tz;
}
function groveDensity(x,z,seed,scale,strength){
 const broad=valueNoise(x/scale,z/scale,seed),detail=valueNoise(x/(scale*.47),z/(scale*.47),seed^0x51ed270b);
 const field=broad*.72+detail*.28;
 return clamp(1-strength+strength*(.1+.9*field),.08,1);
}
export function sampleOpenWorldGroveDensity(x,z,{seed=1,scale=680,strength=.82}={}){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isInteger(seed)||!Number.isFinite(scale)||scale<180||scale>1800||!Number.isFinite(strength)||strength<0||strength>1)throw new RangeError('Forest grove density settings are invalid');
 return groveDensity(x,z,seed,scale,strength);
}
export function createOpenWorldLandscapePlan({roads=[],districts=[],seed=1,treeCount=7000,extent=4300,heightAt=null,maxSlope=.72,slopeSampleSpacing=4,groveScale=680,groveStrength=.82}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Landscape roads and districts must be arrays');
 if(!Number.isInteger(treeCount)||treeCount<0||treeCount>10000)throw new RangeError('Landscape tree count must be between 0 and 10000');
 if(!Number.isFinite(extent)||extent<120||extent>4800)throw new RangeError('Landscape extent must be between 120 and 4800 metres');
 if(heightAt!==null&&typeof heightAt!=='function')throw new TypeError('Landscape height sampler must be a function');
 if(!Number.isFinite(maxSlope)||maxSlope<0||maxSlope>4||!Number.isFinite(slopeSampleSpacing)||slopeSampleSpacing<.5||slopeSampleSpacing>32)throw new RangeError('Landscape slope settings are invalid');
 if(!Number.isFinite(groveScale)||groveScale<180||groveScale>1800||!Number.isFinite(groveStrength)||groveStrength<0||groveStrength>1)throw new RangeError('Landscape grove settings are invalid');
 const trees=[],occupied=districts.map(d=>({x:d.x,z:d.z,radius:Math.max(28,Number(d.radius)||24)}));
 const roadIndex=createRoadEnvelopeIndex(roads,{cellSize:128,margin:64}),gridStep=28,limit=Math.ceil(extent/gridStep),candidates=[];
 let groveRejectedCount=0,groveDensitySum=0,groveCandidateCount=0;
 // Rank the entire candidate field before accepting trees. This prevents the
 // old row-major early exit from clustering every tree along one map edge.
 // A seeded low-frequency density field creates connected groves and natural
 // clearings without adding per-tree meshes or changing the instance pipeline.
 for(let gx=-limit;gx<=limit;gx++)for(let gz=-limit;gz<=limit;gz++){
  const h=hash(gx,gz,seed),x=gx*gridStep+(unit(h)-.5)*17,z=gz*gridStep+(unit(h^0x9e3779b9)-.5)*17;
  if(Math.abs(x)>extent||Math.abs(z)>extent||Math.hypot(x,z)<42)continue;
  if(!roadIndex.isClear(x,z,12)||occupied.some(p=>Math.hypot(x-p.x,z-p.z)<p.radius))continue;
  const density=groveDensity(x,z,seed,groveScale,groveStrength);
  groveDensitySum+=density;groveCandidateCount++;
  if(unit(h^0x68bc21eb)>density){groveRejectedCount++;continue;}
  candidates.push({x,z,h,scale:.78+unit(h^0x85ebca6b)*.72,variant:h%3,rotation:unit(h^0xc2b2ae35)*Math.PI*2});
 }
 candidates.sort((a,b)=>a.h-b.h);
 const spacing=24,cellSize=spacing,placed=new Map(),cell=(x,z)=>[Math.floor(x/cellSize),Math.floor(z/cellSize)];
 let slopeRejectedCount=0,invalidHeightSampleCount=0,maxAcceptedSlope=0;
 for(const item of candidates){
  const [cx,cz]=cell(item.x,item.z);let clear=true;
  for(let dz=-1;dz<=1&&clear;dz++)for(let dx=-1;dx<=1&&clear;dx++){
   for(const other of placed.get((cx+dx)+','+(cz+dz))||[])if(Math.hypot(item.x-other.x,item.z-other.z)<spacing){clear=false;break;}
  }
  if(!clear)continue;
  let y=0,slope=0;
  if(heightAt){
   const d=slopeSampleSpacing,left=heightAt(item.x-d,item.z),right=heightAt(item.x+d,item.z),back=heightAt(item.x,item.z-d),front=heightAt(item.x,item.z+d),centre=heightAt(item.x,item.z);
   if(![left,right,back,front,centre].every(Number.isFinite)){invalidHeightSampleCount++;continue;}
   const dx=(right-left)/(2*d),dz=(front-back)/(2*d);slope=Math.hypot(dx,dz);
   if(!Number.isFinite(slope)){invalidHeightSampleCount++;continue;}
   if(slope>maxSlope){slopeRejectedCount++;continue;}
   y=centre;maxAcceptedSlope=Math.max(maxAcceptedSlope,slope);
  }
  trees.push(Object.freeze({x:item.x,y,z:item.z,slope,scale:item.scale,variant:item.variant,rotation:item.rotation}));
  const k=cx+','+cz;let bucket=placed.get(k);if(!bucket){bucket=[];placed.set(k,bucket);}bucket.push(item);
  if(trees.length>=treeCount)break;
 }
 // Distant landforms frame the full regional map as visual silhouettes.
 const ridges=Array.from({length:64},(_,index)=>{
  const angle=index/64*Math.PI*2,h=hash(index,seed,seed+71);
  return Object.freeze({angle,radius:4050+unit(h)*700,height:42+unit(h^0x27d4eb2d)*92,width:52+unit(h^0x165667b1)*76});
 });
 return Object.freeze({trees:Object.freeze(trees),ridges:Object.freeze(ridges),treeCount:trees.length,extent,roadIndexBuckets:roadIndex.bucketCount,slopeRejectedCount,invalidHeightSampleCount,maxAcceptedSlope,heightConforming:typeof heightAt==='function',groveRejectedCount,groveDensityMean:groveCandidateCount?groveDensitySum/groveCandidateCount:0,groveScale,groveStrength});
}
