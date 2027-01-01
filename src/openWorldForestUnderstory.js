// Canopy-aware fern clusters for the forest floor. Placement is deterministic,
// terrain-conforming and spatially separated from roads, districts and tree trunks.
import {createRoadEnvelopeIndex} from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const densityNoise=(x,z,seed,scale)=>{
 const gx=x/scale,gz=z/scale,ix=Math.floor(gx),iz=Math.floor(gz),tx=smooth(gx-ix),tz=smooth(gz-iz);
 const a=unit(hash(ix,iz,seed)),b=unit(hash(ix+1,iz,seed)),c=unit(hash(ix,iz+1,seed)),d=unit(hash(ix+1,iz+1,seed));
 return (a+(b-a)*tx)*(1-tz)+(c+(d-c)*tx)*tz;
};
function makeTreeIndex(trees,cellSize=24){
 const cells=new Map();
 for(const tree of trees){
  if(!tree||![tree.x,tree.z,tree.scale].every(Number.isFinite)||tree.scale<=0)continue;
  const x=Math.floor(tree.x/cellSize),z=Math.floor(tree.z/cellSize),key=x+','+z;
  let bucket=cells.get(key);if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(tree);
 }
 return {cells,cellSize};
}
function sampleCanopyCover(index,x,z){
 const cx=Math.floor(x/index.cellSize),cz=Math.floor(z/index.cellSize);let cover=0;
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
  for(const tree of index.cells.get((cx+dx)+','+(cz+dz))||[]){
   const radius=4.8*tree.scale+1.6,distance=Math.hypot(x-tree.x,z-tree.z);
   if(distance>=radius)continue;
   cover=Math.max(cover,1-smooth(distance/radius));
  }
 }
 return cover;
}
export function createOpenWorldForestUnderstoryPlan({
 trees=[],roads=[],districts=[],seed=1,extent=4300,maxCount=1800,
 heightAt=null,maxSlope=.72,slopeSampleSpacing=3.5,samplesPerTree=4,
 groveScale=680,groveStrength=.82,minSpacing=5.2
}={}){
 if(!Array.isArray(trees)||!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Forest understory inputs must be arrays');
 if(!Number.isInteger(seed)||!Number.isFinite(extent)||extent<100||extent>4800||
  !Number.isInteger(maxCount)||maxCount<0||maxCount>6000||
  !Number.isInteger(samplesPerTree)||samplesPerTree<1||samplesPerTree>8||
  !Number.isFinite(maxSlope)||maxSlope<0||maxSlope>2||
  !Number.isFinite(slopeSampleSpacing)||slopeSampleSpacing<.5||slopeSampleSpacing>20||
  !Number.isFinite(groveScale)||groveScale<180||groveScale>1800||
  !Number.isFinite(groveStrength)||groveStrength<0||groveStrength>1||
  !Number.isFinite(minSpacing)||minSpacing<2||minSpacing>16||
  (heightAt!==null&&typeof heightAt!=='function'))throw new RangeError('Forest understory settings are invalid');
 const roadIndex=createRoadEnvelopeIndex(roads,{cellSize:128,margin:64}),treeIndex=makeTreeIndex(trees),candidates=[];
 let roadRejectedCount=0,districtRejectedCount=0,canopyRejectedCount=0,slopeRejectedCount=0,invalidHeightSampleCount=0;
 for(let treeIndexValue=0;treeIndexValue<trees.length;treeIndexValue++){
  const tree=trees[treeIndexValue];if(!tree||![tree.x,tree.z,tree.scale].every(Number.isFinite))continue;
  for(let sample=0;sample<samplesPerTree;sample++){
   const h=hash(treeIndexValue*17+sample,Math.round(tree.x*3+tree.z*5),seed);
   const angle=unit(h^0x9e3779b9)*Math.PI*2;
   const radius=2.8+unit(h^0x85ebca6b)*4.8;
   const x=tree.x+Math.cos(angle)*radius,z=tree.z+Math.sin(angle)*radius;
   if(Math.abs(x)>extent||Math.abs(z)>extent)continue;
   if(!roadIndex.isClear(x,z,6)){roadRejectedCount++;continue;}
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+10)){districtRejectedCount++;continue;}
   const canopyCover=sampleCanopyCover(treeIndex,x,z);
   if(canopyCover<.08){canopyRejectedCount++;continue;}
   const grove=densityNoise(x,z,seed^0x51ed270b,groveScale);
   const groveWeight=1-groveStrength+groveStrength*(.18+.82*grove);
   if(unit(h^0x68bc21eb)>clamp(groveWeight*(.35+.65*canopyCover),.05,1)){canopyRejectedCount++;continue;}
   let y=0,slope=0,normalX=0,normalY=1,normalZ=0;
   if(heightAt){
    const d=slopeSampleSpacing,left=heightAt(x-d,z),right=heightAt(x+d,z),back=heightAt(x,z-d),front=heightAt(x,z+d),centre=heightAt(x,z);
    if(![left,right,back,front,centre].every(Number.isFinite)){invalidHeightSampleCount++;continue;}
    const gradientX=(right-left)/(2*d),gradientZ=(front-back)/(2*d);
    slope=Math.hypot(gradientX,gradientZ);
    if(!Number.isFinite(slope)){invalidHeightSampleCount++;continue;}
    if(slope>maxSlope){slopeRejectedCount++;continue;}
    y=centre;
    const normalLength=Math.hypot(gradientX,1,gradientZ)||1;
    normalX=gradientX===0?0:-gradientX/normalLength;normalY=1/normalLength;normalZ=gradientZ===0?0:-gradientZ/normalLength;
   }
   candidates.push({x,y,z,slope,normalX,normalY,normalZ,canopyCover,scale:.62+unit(h^0xc2b2ae35)*.62,rotation:angle,variant:h%3,rank:h});
  }
 }
 candidates.sort((a,b)=>a.rank-b.rank);
 const plants=[],cells=new Map(),cellSize=minSpacing;
 for(const item of candidates){
  const cx=Math.floor(item.x/cellSize),cz=Math.floor(item.z/cellSize);let clear=true;
  for(let dz=-1;dz<=1&&clear;dz++)for(let dx=-1;dx<=1&&clear;dx++)
   for(const other of cells.get((cx+dx)+','+(cz+dz))||[])if(Math.hypot(item.x-other.x,item.z-other.z)<minSpacing){clear=false;break;}
  if(!clear)continue;
  if(plants.length>=maxCount)break;
  plants.push(Object.freeze({x:item.x,y:item.y,z:item.z,slope:item.slope,normalX:item.normalX,normalY:item.normalY,normalZ:item.normalZ,canopyCover:item.canopyCover,scale:item.scale,rotation:item.rotation,variant:item.variant}));
  const key=cx+','+cz;let bucket=cells.get(key);if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(item);
  if(plants.length>=maxCount)break;
 }
 return Object.freeze({ferns:Object.freeze(plants),count:plants.length,candidateCount:candidates.length,roadRejectedCount,districtRejectedCount,canopyRejectedCount,slopeRejectedCount,invalidHeightSampleCount,meanCanopyCover:plants.length?plants.reduce((sum,p)=>sum+p.canopyCover,0)/plants.length:0});
}
