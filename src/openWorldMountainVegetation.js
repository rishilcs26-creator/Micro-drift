// Seeded alpine vegetation follows the exact rendered mountain-belt facets.
import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainVegetationPlan({terrain=[],innerRadius=1350,outerRadius=3650,angularSegments=192,radialSegments=20,seed=1,treeCount=150,shrubCount=210,minTreeHeight=22,maxTreeHeight=132,maxSlope=34}={}){
 if(!Array.isArray(terrain)||!terrain.length||!Number.isFinite(innerRadius)||!Number.isFinite(outerRadius)||outerRadius<=innerRadius||!Number.isInteger(angularSegments)||angularSegments<8||!Number.isInteger(radialSegments)||radialSegments<2||!Number.isFinite(seed)||!Number.isInteger(treeCount)||treeCount<0||treeCount>260||!Number.isInteger(shrubCount)||shrubCount<0||shrubCount>420||![minTreeHeight,maxTreeHeight,maxSlope].every(Number.isFinite)||minTreeHeight<0||maxTreeHeight<=minTreeHeight||maxSlope<=0||maxSlope>90)throw new RangeError('Mountain vegetation settings are invalid');
 const expected=(radialSegments+1)*(angularSegments+1)*3;
 if(terrain.length!==expected||!terrain.every(Number.isFinite))throw new RangeError('Mountain vegetation terrain grid is invalid');
 const surfacePlan={positions:terrain,angularSegments,radialSegments,innerRadius,outerRadius};
 const mixRadius=(i,offset)=>innerRadius+180+unit(seed*73+i*11+offset)*(outerRadius-innerRadius-360);
 const sample=(count,offset,kind)=>{const out=[];for(let i=0;i<count*9&&out.length<count;i++){const r=mixRadius(i,offset),a=unit(seed*31+i*7+offset)*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,surface=sampleContinuousMountainBeltSurface(surfacePlan,x,z);if(!surface)continue;const y=surface.height;if(y<minTreeHeight||y>maxTreeHeight||surface.slope>maxSlope)continue;if(unit(seed*1009+i*17+offset)<(kind==='tree'?.48:.35))continue;out.push(Object.freeze({x,y,z,normalX:surface.normalX,normalY:surface.normalY,normalZ:surface.normalZ,slope:surface.slope,scale:kind==='tree'?.72+unit(seed+i*13)*.72:.55+unit(seed+i*19)*.65,rotation:unit(seed+i*23)*Math.PI*2}));}return Object.freeze(out);};
 const trees=sample(treeCount,101,'tree'),shrubs=sample(shrubCount,307,'shrub');
 return Object.freeze({trees,shrubs,treeCount:trees.length,shrubCount:shrubs.length});
}
