// Deterministic low roadside geology for full-scale open-world destinations.
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const PALETTES=Object.freeze({
 desk:[0x77736a,0x8a857a,0x625f58],
 pencil:[0x8b7770,0xa18b80,0x75635f],
 domino:[0x9a927e,0xb0a68e,0x777365],
 watch:[0x53665c,0x6d796b,0x414f49],
 painter:[0x88776a,0xa08a76,0x6e655d],
 vinyl:[0x8d887d,0xa9a18f,0x6d6a63],
 carpenter:[0x776b59,0x91816a,0x5f594e],
 scholar:[0x89877d,0xa6a394,0x6d706b],
 mechanic:[0x777d80,0x92999a,0x5e666a],
 breakfast:[0x9b8c70,0xb0a080,0x796c58],
 attic:[0x77716d,0x938780,0x615d5b]
});
export function createOpenWorldGeologyPlan({roads=[],districts=[],seed=1,destinationId='desk',maxCount=800,extent=4300,minSpacing=8.8,heightAt=null,maxSlope=1.15,slopeSampleSpacing=4}={}){
 if(!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Geology roads and districts must be arrays');
 if(!Number.isInteger(seed)||!Number.isInteger(maxCount)||maxCount<0||maxCount>2000)throw new RangeError('Geology seed or count is invalid');
 if(!Number.isFinite(extent)||extent<120||!Number.isFinite(minSpacing)||minSpacing<4||(heightAt!==null&&typeof heightAt!=='function')||!Number.isFinite(maxSlope)||maxSlope<0||maxSlope>2||!Number.isFinite(slopeSampleSpacing)||slopeSampleSpacing<.5||slopeSampleSpacing>20)throw new RangeError('Geology placement bounds are invalid');
 const palette=PALETTES[destinationId]||PALETTES.desk,candidates=[],roadIndex=createRoadEnvelopeIndex(roads,{cellSize:128,margin:64});let slopeRejectedCount=0,invalidHeightSampleCount=0,maxAcceptedSlope=0;
 roads.forEach((road,index)=>{
  if(!road||![road.x,road.z,road.length,road.width,road.yaw].every(Number.isFinite)||road.length<24||road.width<3)return;
  const steps=Math.max(2,Math.ceil(road.length/28));
  for(let step=1;step<steps;step++)for(const side of [-1,1]){
   const h=hash(index*37+step,side*29,seed),t=step/steps+(unit(h)-.5)*.045;
   const along=road.length*(t-.5),offset=road.width/2+13+unit(h^0x9e3779b9)*12;
   const x=road.x+Math.sin(road.yaw)*along+Math.cos(road.yaw)*side*offset;
   const z=road.z+Math.cos(road.yaw)*along-Math.sin(road.yaw)*side*offset;
   if(Math.hypot(x,z)<54||Math.abs(x)>extent||Math.abs(z)>extent)continue;
   const scaleX=1.8+unit(h^0x85ebca6b)*3.6,scaleZ=1.5+unit(h^0x27d4eb2d)*3.1;
   const footprint=Math.hypot(scaleX,scaleZ);
   if(!roadIndex.isClear(x,z,footprint+8))continue;
   if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(x-d.x,z-d.z)<Math.max(24,Number(d.radius)||0)+16))continue;
   let y=0,slope=0,tiltX=(unit(h^0x51ed270b)-.5)*.22,tiltZ=(unit(h^0x68bc21eb)-.5)*.2;
   if(heightAt){const d=slopeSampleSpacing,left=heightAt(x-d,z),right=heightAt(x+d,z),back=heightAt(x,z-d),front=heightAt(x,z+d),centre=heightAt(x,z);if(![left,right,back,front,centre].every(Number.isFinite)){invalidHeightSampleCount++;continue;}const gx=(right-left)/(2*d),gz=(front-back)/(2*d);slope=Math.hypot(gx,gz);if(!Number.isFinite(slope)){invalidHeightSampleCount++;continue;}if(slope>maxSlope){slopeRejectedCount++;continue;}y=centre;tiltX-=Math.atan(gz);tiltZ+=Math.atan(gx);}
   maxAcceptedSlope=Math.max(maxAcceptedSlope,slope);
   candidates.push({x,y,z,slope,rank:h,scaleX,scaleY:.75+unit(h^0xc2b2ae35)*1.5,scaleZ,rotation:unit(h^0x165667b1)*Math.PI*2,tiltX,tiltZ,color:palette[h%palette.length]});
  }
 });
 candidates.sort((a,b)=>a.rank-b.rank);
 const rocks=[],spacingCells=new Map(),cellSize=minSpacing;
 const cellKey=(x,z)=>Math.floor(x/cellSize)+','+Math.floor(z/cellSize);
 let spacingChecks=0;
 for(const rock of candidates){
  if(rocks.length>=maxCount)break;
  const cx=Math.floor(rock.x/cellSize),cz=Math.floor(rock.z/cellSize);let clear=true;
  for(let dz=-1;dz<=1&&clear;dz++)for(let dx=-1;dx<=1&&clear;dx++){
   for(const other of spacingCells.get((cx+dx)+','+(cz+dz))||[]){
    spacingChecks++;
    if(Math.hypot(rock.x-other.x,rock.z-other.z)<minSpacing){clear=false;break;}
   }
  }
  if(clear){const accepted=Object.freeze({...rock});rocks.push(accepted);const key=cellKey(rock.x,rock.z);let bucket=spacingCells.get(key);if(!bucket){bucket=[];spacingCells.set(key,bucket);}bucket.push(accepted);}
 }
 return Object.freeze({rocks:Object.freeze(rocks),count:rocks.length,candidateCount:candidates.length,spacingChecks,spacingCellSize:cellSize,slopeRejectedCount,invalidHeightSampleCount,maxAcceptedSlope,terrainConforming:typeof heightAt==='function'});
}
