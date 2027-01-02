// Terrain-conforming gravel bars along mountain stream margins.
import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
import { createRoadEnvelopeIndex } from './openWorldRoadSafety.js?v=shared-road-envelope-index-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const unit=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
export function createMountainStreamGravelBarPlan({paths=[],terrainSurfacePlan=null,roads=[],roadIndex=null,seed=1,maxBars=24,minWidth=2.2,maxWidth=5.5,minLength=5,maxLength=13,roadClearance=12,maxSlope=26}={}){
 if(!Array.isArray(paths)||!Array.isArray(roads)||!terrainSurfacePlan||typeof terrainSurfacePlan!=='object'||!Number.isFinite(seed)||!Number.isInteger(maxBars)||maxBars<0||maxBars>48||![minWidth,maxWidth,minLength,maxLength,roadClearance,maxSlope].every(Number.isFinite)||minWidth<1||maxWidth<minWidth||maxWidth>9||minLength<2||maxLength<minLength||maxLength>22||roadClearance<0||roadClearance>64||maxSlope<1||maxSlope>60||(terrainSurfacePlan!==null&&(!terrainSurfacePlan||typeof terrainSurfacePlan!=='object'))||(roadIndex!==null&&typeof roadIndex.isClear!=='function'))throw new RangeError('Mountain stream gravel bar settings are invalid');
 for(const road of roads)if(!road||![road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)||road.length<=0||road.width<=0)throw new RangeError('Mountain stream gravel bar road descriptors are invalid');
 const safety=roadIndex||createRoadEnvelopeIndex(roads,{cellSize:128,margin:64}),positions=[],colors=[],indices=[],bars=[];
 const palette=[[.38,.36,.31],[.48,.44,.35],[.57,.52,.41],[.66,.60,.48]];
 const valid=paths.filter(p=>p&&Number.isFinite(p.width)&&p.width>0&&Array.isArray(p.points)&&p.points.length>=8&&p.points.every(q=>q&&[q.x,q.y,q.z].every(Number.isFinite)));
 let attempted=0,rejectedTerrain=0,rejectedSlope=0,rejectedRoad=0;
 for(let pi=0;pi<valid.length&&bars.length<maxBars;pi++){
  const path=valid[pi],stride=Math.max(5,Math.floor((path.points.length-2)/Math.max(1,Math.ceil(maxBars/valid.length))));
  for(let at=3;at<path.points.length-3&&bars.length<maxBars;at+=stride){
   const p=path.points[at],before=path.points[at-2],after=path.points[at+2],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz);if(len<1)continue;
   const nx=-dz/len,nz=dx/len,side=((bars.length+pi)&1)?1:-1,barWidth=minWidth+unit(seed*17+pi*31+at*7)*(maxWidth-minWidth),barLength=minLength+unit(seed*23+pi*37+at*11)*(maxLength-minLength),offset=path.width*.5+barWidth*.28+unit(seed*29+pi*41+at*13)*1.2,cx=p.x+nx*side*offset,cz=p.z+nz*side*offset;
   attempted++;if(!safety.isClear(cx,cz,roadClearance)){rejectedRoad++;continue;}
   const localPositions=[],localColors=[],localIndices=[],ring=8;
   const center=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,cx,cz):null;
   if(!center){rejectedTerrain++;continue;}if(center.slope>maxSlope){rejectedSlope++;continue;}
   localPositions.push(cx,center.height+.045,cz);localColors.push(...palette[Math.floor(unit(seed+pi*19+at*5)*palette.length)]);
   let validPatch=true;
   for(let k=0;k<ring;k++){
    const a=k/ring*Math.PI*2,along=Math.cos(a)*barLength*.5,across=Math.sin(a)*barWidth*.5;
    const x=cx+dx/len*along+nx*side*across,z=cz+dz/len*along+nz*side*across;
    const surface=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,x,z):null;
    if(!surface||surface.slope>maxSlope){validPatch=false;break;}
    localPositions.push(x,surface.height+.045,z);
    const tone=palette[Math.floor(unit(seed*31+pi*43+at*17+k*7)*palette.length)],shade=.9+unit(seed*37+pi*47+at*23+k*11)*.18;localColors.push(tone[0]*shade,tone[1]*shade,tone[2]*shade);
   }
   if(!validPatch){rejectedTerrain++;continue;}
   for(let k=0;k<ring;k++)localIndices.push(0,k+1,(k+1)%ring+1);
   const base=positions.length/3;positions.push(...localPositions);colors.push(...localColors);indices.push(...localIndices.map(i=>i+base));
   bars.push(Object.freeze({x:cx,z:cz,width:barWidth,length:barLength,side,pathIndex:pi,pointIndex:at}));
  }
 }
 return Object.freeze({positions:Object.freeze(positions),colors:Object.freeze(colors),indices:Object.freeze(indices),bars:Object.freeze(bars),count:bars.length,attempted,rejectedTerrain,rejectedSlope,rejectedRoad,vertexCount:positions.length/3,triangleCount:indices.length/3});
}
