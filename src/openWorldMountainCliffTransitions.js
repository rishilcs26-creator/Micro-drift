// Faceted mountain cliff faces and talus fans soften the transition from forested foothills to exposed stone.
import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const x=Math.sin(n*91.73+17.41)*43758.5453;return(x-Math.floor(x))*2-1;};
const mix=(a,b,t)=>a+(b-a)*t;
const DEFAULT_PALETTE=Object.freeze({facets:[[.27,.30,.27],[.34,.32,.28],[.40,.38,.33],[.46,.43,.37]],talus:[.35,.34,.29],foothill:[.28,.36,.25]});
export function createMountainCliffTransitionPlan({peaks=[],seed=1,facetsPerPeak=5,baseOffset=42,faceDepth=34,faceWidthScale=.82,baseHeight=16,minCliffHeight=24,maxCliffHeight=310,talusDepth=74,relief=8,maxPeaks=36,palette=DEFAULT_PALETTE,terrainSurfacePlan=null}={}){
 const nums=[baseOffset,faceDepth,faceWidthScale,baseHeight,minCliffHeight,maxCliffHeight,talusDepth,relief];
 if(!Array.isArray(peaks)||!peaks.length||!Number.isFinite(seed)||!Number.isInteger(facetsPerPeak)||facetsPerPeak<2||facetsPerPeak>8||!nums.every(Number.isFinite)||baseOffset<0||faceDepth<8||faceWidthScale<=0||faceWidthScale>2||baseHeight<0||minCliffHeight<baseHeight||maxCliffHeight<=minCliffHeight||talusDepth<12||relief<0||relief>20||!Number.isInteger(maxPeaks)||maxPeaks<1||maxPeaks>36||(terrainSurfacePlan!==null&&(!terrainSurfacePlan||typeof terrainSurfacePlan!=='object')))throw new RangeError('Mountain cliff settings are invalid');
 const valid=peaks.filter(p=>p&&[p.x,p.z,p.height,p.width].every(Number.isFinite)&&p.height>0&&p.width>0).slice(0,maxPeaks);
 if(!valid.length)throw new RangeError('Mountain cliffs require valid peaks');
 const selectedPalette=palette||DEFAULT_PALETTE;
 if(!Array.isArray(selectedPalette.facets)||selectedPalette.facets.length<4||!selectedPalette.facets.every(c=>Array.isArray(c)&&c.length===3&&c.every(v=>Number.isFinite(v)&&v>=0&&v<=1))||!['talus','foothill'].every(k=>Array.isArray(selectedPalette[k])&&selectedPalette[k].length===3&&selectedPalette[k].every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw new RangeError('Mountain cliff palette is invalid');
 const positions=[],colors=[],indices=[],facetColors=selectedPalette.facets,talusColor=selectedPalette.talus,greenColor=selectedPalette.foothill;let sampledBaseVertices=0,invalidTerrainFacets=0;
 const vertex=(x,y,z,c)=>{positions.push(x,y,z);colors.push(...c);return positions.length/3-1;};
 for(let j=0;j<valid.length;j++){
  const p=valid[j],r=Math.hypot(p.x,p.z),a=Math.atan2(p.z,p.x),width=Math.max(32,p.width*faceWidthScale),bottom=clamp(baseHeight+p.height*.11,minCliffHeight,maxCliffHeight-12),top=clamp(p.height*.76,minCliffHeight+12,maxCliffHeight);
  for(let f=0;f<facetsPerPeak;f++){
   const q=(f/(facetsPerPeak-1)-.5),angle=a+q*Math.max(.035,p.width/r*.9),jitter=hash(seed*1000+j*31+f),span=width/facetsPerPeak*(.82+.18*jitter),midR=r+baseOffset+jitter*faceDepth*.18;
   const nx=Math.cos(angle),nz=Math.sin(angle),tx=-nz,tz=nx;
   const lowerY=bottom+Math.abs(jitter)*relief*.4,upperY=top+hash(seed*2000+j*47+f)*relief;
   const x0=nx*midR+tx*(-span*.5),z0=nz*midR+tz*(-span*.5),x1=nx*midR+tx*(span*.5),z1=nz*midR+tz*(span*.5);
   const bx0=x0+nx*faceDepth,bz0=z0+nz*faceDepth,bx1=x1+nx*faceDepth,bz1=z1+nz*faceDepth;
   const apron=talusDepth*(.78+.22*Math.abs(jitter)),ox0=x0+nx*(faceDepth+apron),oz0=z0+nz*(faceDepth+apron),ox1=x1+nx*(faceDepth+apron),oz1=z1+nz*(faceDepth+apron);
   const base0=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,bx0,bz0):null,base1=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,bx1,bz1):null;
   const apron0=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,ox0,oz0):null,apron1=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,ox1,oz1):null;
   if(terrainSurfacePlan&&(!base0||!base1||!apron0||!apron1)){invalidTerrainFacets++;continue;}
   if(terrainSurfacePlan)sampledBaseVertices+=4;
   const b0=vertex(bx0,base0?base0.height:lowerY,bz0,talusColor),b1=vertex(bx1,base1?base1.height:lowerY+Math.abs(jitter)*2,bz1,talusColor);
   const t0=vertex(x0,upperY,z0,facetColors[(f+j)%facetColors.length]),t1=vertex(x1,upperY+hash(seed*3000+j*53+f)*relief,z1,facetColors[(f+j+1)%facetColors.length]);
   indices.push(b0,t0,b1,b1,t0,t1);
   // The scree apron starts and ends on the exact rendered mountain facet.
   const outer0=vertex(ox0,apron0?apron0.height:baseHeight-1,oz0,greenColor),outer1=vertex(ox1,apron1?apron1.height:baseHeight-1,oz1,greenColor);
   indices.push(b0,outer0,b1,b1,outer0,outer1);
  }
 }
 return Object.freeze({positions:Object.freeze(positions),colors:Object.freeze(colors),indices:Object.freeze(indices),vertexCount:positions.length/3,triangleCount:indices.length/3,peakCount:valid.length,facetCount:indices.length/12,sampledBaseVertices,invalidTerrainFacets});
}
