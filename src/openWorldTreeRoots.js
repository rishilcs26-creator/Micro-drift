// Terrain-conforming exposed root flares around mature trees.
import {createRoadEnvelopeIndex} from './openWorldRoadSafety.js?v=roadside-safety-envelope-1';
const hash=(x,z,seed)=>{let n=(Math.imul(x+seed,374761393)+Math.imul(z-seed,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;};
const unit=n=>((n>>>0)%1000003)/1000003;
const PALETTES=Object.freeze({desk:[0x59432f,0x72563a],pencil:[0x604638,0x795c43],domino:[0x62523a,0x7c6848],watch:[0x4c4030,0x66543a],painter:[0x65452f,0x815a3b],vinyl:[0x685236,0x846c43],carpenter:[0x55402b,0x705336],scholar:[0x5d4e3a,0x77664a],mechanic:[0x5a5145,0x746957],breakfast:[0x705431,0x8b6c3d],attic:[0x584333,0x725543]});
export function createOpenWorldTreeRootPlan({trees=[],roads=[],districts=[],seed=1,destinationId='desk',extent=4300,maxSegments=7200,trunkRadiusBottom=.44,heightAt=null,maxSlope=.48,slopeSampleSpacing=2.5,roadClearance=2.2,districtClearance=8,minScale=.85}={}){
 if(!Array.isArray(trees)||!Array.isArray(roads)||!Array.isArray(districts))throw new TypeError('Tree-root inputs must be arrays');
 if(!Number.isInteger(seed)||!Number.isInteger(maxSegments)||maxSegments<0||maxSegments>12000||![extent,trunkRadiusBottom,maxSlope,slopeSampleSpacing,roadClearance,districtClearance,minScale].every(Number.isFinite)||extent<100||extent>4800||trunkRadiusBottom<=0||trunkRadiusBottom>2||maxSlope<0||maxSlope>1.5||slopeSampleSpacing<.5||slopeSampleSpacing>20||roadClearance<0||roadClearance>20||districtClearance<0||districtClearance>60||minScale<.4||minScale>2||(heightAt!==null&&typeof heightAt!=='function'))throw new RangeError('Tree-root settings are invalid');
 const roadIndex=createRoadEnvelopeIndex(roads,{cellSize:128,margin:64}),palette=PALETTES[destinationId]||PALETTES.desk,candidates=[];let invalidTreeCount=0,roadRejectedCount=0,districtRejectedCount=0,slopeRejectedCount=0,invalidHeightSampleCount=0;
 const sample=(x,z)=>heightAt?heightAt(x,z):NaN;
 const slopeAt=(x,z)=>{if(!heightAt)return 0;const d=slopeSampleSpacing,a=sample(x-d,z),b=sample(x+d,z),c=sample(x,z-d),e=sample(x,z+d);if(![a,b,c,e].every(Number.isFinite))return NaN;return Math.hypot((b-a)/(2*d),(e-c)/(2*d));};
 for(let i=0;i<trees.length;i++){
  const tree=trees[i];if(!tree||![tree.x,tree.y,tree.z,tree.scale,tree.rotation].every(Number.isFinite)||tree.scale<minScale||tree.scale>4){if(tree)invalidTreeCount++;continue;}
  const sampleTree=(x,z)=>heightAt?heightAt(x,z):tree.y;\n  const base=sampleTree(tree.x,tree.z);if(!Number.isFinite(base)){invalidHeightSampleCount++;continue;}
  const h=hash(i*43,Math.round(tree.x*3+tree.z*7),seed),spokes=4+(h%4),phase=unit(h^0x9e3779b9)*Math.PI*2,rootStart=trunkRadiusBottom*tree.scale*.72;
  for(let j=0;j<spokes;j++){
   const q=hash(i,j,seed^0x51ed270b),angle=phase+j*Math.PI*2/spokes+(unit(q^0x85ebca6b)-.5)*.42+tree.rotation;
   const length=(1.55+unit(q^0xc2b2ae35)*2.45)*tree.scale,points=[{t:0,r:rootStart},{t:.52,r:rootStart+length*.52},{t:1,r:rootStart+length}].map(p=>({x:tree.x+Math.cos(angle)*p.r,y:0,z:tree.z+Math.sin(angle)*p.r,t:p.t}));
   let rejected=false;
   for(const p of points){if(Math.abs(p.x)>extent||Math.abs(p.z)>extent||!roadIndex.isClear(p.x,p.z,roadClearance*tree.scale)){roadRejectedCount++;rejected=true;break;}if(districts.some(d=>d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Math.hypot(p.x-d.x,p.z-d.z)<Math.max(24,Number(d.radius)||0)+districtClearance)){districtRejectedCount++;rejected=true;break;}}
   if(rejected)continue;
   for(const p of points){p.y=sampleTree(p.x,p.z);p.slope=slopeAt(p.x,p.z);if(!Number.isFinite(p.y)||!Number.isFinite(p.slope)){invalidHeightSampleCount++;rejected=true;break;}if(p.slope>maxSlope){slopeRejectedCount++;rejected=true;break;}}
   if(rejected)continue;
   points[0].y=base+.035;points[1].y+=.045;points[2].y+=.025;
   for(let k=0;k<2;k++){
    const a=points[k],b=points[k+1],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,length3d=Math.hypot(dx,dy,dz),width=(.12+unit(q^((k+1)*0x27d4eb2d))*.085)*tree.scale*(1-k*.24);
    if(length3d<.18)continue;
    candidates.push(Object.freeze({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,z:(a.z+b.z)*.5,dx,dy,dz,length:length3d,radiusTop:width*.38,radiusBottom:width,color:palette[hash(i,j+k,seed^0x165667b1)%palette.length],treeIndex:i,spoke:j,segment:k,slope:Math.max(a.slope,b.slope),rank:hash(i*7+j,k,seed)}));
   }
  }
 }
 candidates.sort((a,b)=>a.rank-b.rank);const segments=candidates.slice(0,maxSegments);
 return Object.freeze({segments:Object.freeze(segments),count:segments.length,sourceTreeCount:trees.length,invalidTreeCount,roadRejectedCount,districtRejectedCount,slopeRejectedCount,invalidHeightSampleCount,truncatedCount:Math.max(0,candidates.length-segments.length)});
}
