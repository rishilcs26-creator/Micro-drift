// Deterministic terrain-conforming talus fragments around roadside rock outcrops.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(n)=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
const unit=n=>(hash(n)>>>0)/4294967296;
export function createOpenWorldTalusPlan({rocks=[],roads=[],districts=[],heightAt=null,seed=1,maxCount=1200,extent=4300,maxSlope=.9,slopeSampleSpacing=3,minSpacing=2.8}={}){
 if(!Array.isArray(rocks)||!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Talus inputs must be arrays');
 if((heightAt!==null&&typeof heightAt!=='function')||!Number.isInteger(seed)||!Number.isInteger(maxCount)||maxCount<0||maxCount>3000||!Number.isFinite(extent)||extent<120||!Number.isFinite(maxSlope)||maxSlope<0||maxSlope>2||!Number.isFinite(slopeSampleSpacing)||slopeSampleSpacing<.5||slopeSampleSpacing>20||!Number.isFinite(minSpacing)||minSpacing<1)throw new RangeError('Talus settings are invalid');
 const roadIndex=createRoadEnvelopeIndex(roads,{cellSize:96,margin:40}),candidates=[];let invalidHeightSampleCount=0,slopeRejectedCount=0;
 for(let r=0;r<rocks.length;r++){
  const rock=rocks[r];if(!rock||![rock.x,rock.y,rock.z,rock.scaleX,rock.scaleY,rock.scaleZ].every(Number.isFinite))continue;
  const downhillX=Math.sin(rock.tiltZ||0),downhillZ=Math.sin(rock.tiltX||0);
  for(let k=0;k<4;k++){
   const h=hash(seed+r*977+k*131),angle=(k/4)*Math.PI*2+(unit(h)-.5)*.8;
   const bias=(k%2===0?1.25:.65),dx=Math.cos(angle)+downhillX*bias,dz=Math.sin(angle)+downhillZ*bias,len=Math.hypot(dx,dz)||1;
   const radialFalloff=unit(h^0x9e3779b9),radius=Math.max(rock.scaleX,rock.scaleZ)*(.62+radialFalloff*.78);
   const x=rock.x+dx/len*radius,z=rock.z+dz/len*radius;
   // Larger angular blocks remain close to the source outcrop; progressively
   // smaller fragments form a natural scree apron farther down the slope.
   const sizeMultiplier=1-radialFalloff*.38;
   const sx=(.22+unit(h^0x85ebca6b)*.58)*sizeMultiplier,sz=(.2+unit(h^0x27d4eb2d)*.5)*sizeMultiplier,sy=(.16+unit(h^0xc2b2ae35)*.32)*sizeMultiplier;
   if(Math.abs(x)>extent||Math.abs(z)>extent||!roadIndex.isClear(x,z,Math.hypot(sx,sz)+5))continue;
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+12))continue;
   let y=0,slope=0,normalX=0,normalY=1,normalZ=0;
   if(heightAt){const d=slopeSampleSpacing,l=heightAt(x-d,z),rr=heightAt(x+d,z),b=heightAt(x,z-d),f=heightAt(x,z+d),c=heightAt(x,z);if(![l,rr,b,f,c].every(Number.isFinite)){invalidHeightSampleCount++;continue;}const gradientX=(rr-l)/(2*d),gradientZ=(f-b)/(2*d);slope=Math.hypot(gradientX,gradientZ);if(!Number.isFinite(slope)){invalidHeightSampleCount++;continue;}if(slope>maxSlope){slopeRejectedCount++;continue;}const normalLength=Math.hypot(gradientX,1,gradientZ)||1;normalX=-gradientX/normalLength;normalY=1/normalLength;normalZ=-gradientZ/normalLength;y=c;}
   candidates.push({x,y,z,scaleX:sx,scaleY:sy,scaleZ:sz,radialFalloff,sizeMultiplier,sourceRockIndex:r,rotation:unit(h^0x165667b1)*Math.PI*2,normalX,normalY,normalZ,color:Number.isInteger(rock.color)?rock.color:0x77736a,rank:h});
  }
 }
 candidates.sort((a,b)=>a.rank-b.rank);
 const stones=[],cells=new Map(),cellSize=minSpacing;let spacingChecks=0;
 for(const stone of candidates){if(stones.length>=maxCount)break;const cx=Math.floor(stone.x/cellSize),cz=Math.floor(stone.z/cellSize);let clear=true;
  for(let dz=-1;dz<=1&&clear;dz++)for(let dx=-1;dx<=1&&clear;dx++)for(const other of cells.get((cx+dx)+','+(cz+dz))||[]){spacingChecks++;if(Math.hypot(stone.x-other.x,stone.z-other.z)<minSpacing){clear=false;break;}}
  if(clear){const item=Object.freeze({...stone});stones.push(item);const key=cx+','+cz;let bucket=cells.get(key);if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(item);}
 }
 return Object.freeze({stones:Object.freeze(stones),count:stones.length,candidateCount:candidates.length,spacingChecks,slopeRejectedCount,invalidHeightSampleCount,terrainConforming:typeof heightAt==='function'});
}
