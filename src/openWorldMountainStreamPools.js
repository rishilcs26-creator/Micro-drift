import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
// Terrain-conforming mountain pools with deterministic, irregular banks.
const hash=n=>{const x=Math.sin(n*157.31+91.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createMountainStreamPoolPlan({paths=[],seed=1,maxPools=4,minRadius=11,maxRadius=24,shoreWidth=3.5,segments=20,terrainHeightAt=null,terrainSurfacePlan=null}={}){
 if(!Array.isArray(paths)||!Number.isFinite(seed)||!Number.isInteger(maxPools)||maxPools<0||maxPools>6||![minRadius,maxRadius,shoreWidth].every(Number.isFinite)||minRadius<5||maxRadius<minRadius||maxRadius>35||shoreWidth<1||shoreWidth>8||!Number.isInteger(segments)||segments<12||segments>32||(terrainHeightAt!==null&&typeof terrainHeightAt!=='function')||(terrainSurfacePlan!==null&&(!terrainSurfacePlan||typeof terrainSurfacePlan!=='object')))throw new RangeError('Mountain pool settings are invalid');
 const pools=[];
 for(let i=0;i<Math.min(paths.length,maxPools);i++){
  const path=paths[i];if(!path||!Array.isArray(path.points)||path.points.length<5||!Number.isFinite(path.width)||path.width<=0)continue;
  const points=path.points;let at=1;for(let j=2;j<points.length-1;j++)if(Number.isFinite(points[j]?.y)&&points[j].y<points[at].y)at=j;
  const p=points[at],before=points[at-1],after=points[at+1];if(!p||![p.x,p.y,p.z,before?.x,before?.z,after?.x,after?.z].every(Number.isFinite))continue;
  const dx=after.x-before.x,dz=after.z-before.z,angle=Math.atan2(dz,dx),rx=minRadius+unit(seed*31+i*13)*(maxRadius-minRadius),rz=rx*(.62+unit(seed*37+i*17)*.22);
  pools.push(Object.freeze({x:p.x,y:p.y,z:p.z,angle,rx,rz,shoreWidth,segments,seed:seed*101+i*17}));
 }
 const waterPositions=[],waterIndices=[],shorePositions=[],shoreIndices=[];let sampledBankVertices=0,invalidBankSamples=0;
 for(const pool of pools){
  const base=waterPositions.length/3,shoreBase=shorePositions.length/3,ca=Math.cos(pool.angle),sa=Math.sin(pool.angle),waterY=pool.y+.08;
  waterPositions.push(pool.x,waterY,pool.z);
  const ring=[];
  for(let j=0;j<=pool.segments;j++){
   const a=j/pool.segments*Math.PI*2,c=Math.cos(a),s=Math.sin(a),rough=1+.035*hash(pool.seed+j*3),x=c*pool.rx*rough,z=s*pool.rz*rough,wx=pool.x+x*ca-z*sa,wz=pool.z+x*sa+z*ca;
   waterPositions.push(wx,waterY,wz);if(j>0)waterIndices.push(base,base+j,base+j+1);
   const bankRadii=[1.015,1.28,1+pool.shoreWidth/Math.max(pool.rx,pool.rz)],bank=[];
   for(let k=0;k<bankRadii.length;k++){
    const radius=bankRadii[k]*(1+.045*hash(pool.seed+j*7+k*29)),bx=pool.x+c*pool.rx*radius*ca-s*pool.rz*radius*sa,bz=pool.z+c*pool.rx*radius*sa+s*pool.rz*radius*ca;
    const surface=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,bx,bz):null;let ground=surface?surface.height:terrainHeightAt?terrainHeightAt(bx,bz):pool.y-.12;
    if(!Number.isFinite(ground)){invalidBankSamples++;ground=pool.y-.12;}else sampledBankVertices++;
    const y=k===0?Math.min(ground,waterY-.12):k===1?ground:ground+.015;
    shorePositions.push(bx,y,bz);bank.push(shorePositions.length/3-1);
   }
   ring.push(bank);
  }
  for(let j=0;j<pool.segments;j++)for(let k=0;k<2;k++){
   const a=ring[j][k],b=ring[j+1][k],c=ring[j][k+1],d=ring[j+1][k+1];shoreIndices.push(a,b,c,b,d,c);
  }
 }
 return Object.freeze({terrainSurfaceSampleCount:terrainSurfacePlan?sampledBankVertices:0,pools:Object.freeze(pools),waterPositions:Object.freeze(waterPositions),waterIndices:Object.freeze(waterIndices),shorePositions:Object.freeze(shorePositions),shoreIndices:Object.freeze(shoreIndices),poolCount:pools.length,sampledBankVertices,invalidBankSamples,shoreRingCount:3});
}
