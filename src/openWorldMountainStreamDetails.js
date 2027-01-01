import { sampleContinuousMountainBeltSurface } from './openWorldMountainSurface.js?v=exact-mountain-surface-1';
// Add terrain-conforming natural banks, rounded stream stones and cascade sheets around mountain streams.
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return(x-Math.floor(x))*2-1;};
const unit=n=>hash(n)*.5+.5;
export function createMountainStreamDetailPlan({paths=[],seed=1,bankWidth=1.8,rockCount=64,fallThreshold=4.5,maxFalls=12,terrainHeightAt=null,terrainSurfacePlan=null}={}){
 if(!Array.isArray(paths)||!Number.isFinite(seed)||!Number.isFinite(bankWidth)||bankWidth<.5||bankWidth>5||!Number.isInteger(rockCount)||rockCount<0||rockCount>100||!Number.isFinite(fallThreshold)||fallThreshold<1||fallThreshold>20||!Number.isInteger(maxFalls)||maxFalls<0||maxFalls>20||(terrainHeightAt!==null&&typeof terrainHeightAt!=='function')||(terrainSurfacePlan!==null&&(!terrainSurfacePlan||typeof terrainSurfacePlan!=='object')))throw new RangeError('Mountain stream detail settings are invalid');
 const valid=paths.filter(p=>p&&Number.isFinite(p.width)&&p.width>0&&Array.isArray(p.points)&&p.points.length>=3&&p.points.every(v=>v&&[v.x,v.y,v.z].every(Number.isFinite)));
 const banks=[],bankIndices=[],falls=[],fallIndices=[],stones=[],bankRanges=[];let sampledBankVertices=0,invalidBankSamples=0,sampledStoneGround=0,invalidStoneGround=0;
 const sample=(x,z,fallback)=>{const surface=terrainSurfacePlan?sampleContinuousMountainBeltSurface(terrainSurfacePlan,x,z):null,y=surface?surface.height:terrainSurfacePlan?null:terrainHeightAt?terrainHeightAt(x,z):fallback;if(Number.isFinite(y)){if(terrainSurfacePlan||terrainHeightAt)sampledBankVertices++;return y;}if(terrainSurfacePlan||terrainHeightAt)invalidBankSamples++;return fallback;};
 for(const path of valid){
  const pts=path.points,base=banks.length/3;
  bankRanges.push(Object.freeze({vertexStart:base,vertexCount:pts.length*4}));
  for(let i=0;i<pts.length;i++){
   const p=pts[i],before=pts[Math.max(0,i-1)],after=pts[Math.min(pts.length-1,i+1)],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len,fade=Math.min(1,.35+i*.16,.35+(pts.length-1-i)*.16),outer=path.width*.5+bankWidth*fade,inner=path.width*.5;
   const lx=p.x+nx*inner,lz=p.z+nz*inner,lox=p.x+nx*outer,loz=p.z+nz*outer,rx=p.x-nx*inner,rz=p.z-nz*inner,rox=p.x-nx*outer,roz=p.z-nz*outer;
   const points=[[lx,lz,p.y-.16],[lox,loz,p.y-.24],[rx,rz,p.y-.16],[rox,roz,p.y-.24]];
   for(const [x,z,fallback] of points){const y=sample(x,z,fallback);banks.push(x,y+(fallback===p.y-.16?.035:.012),z);}
   if(i>0){const q=base+i*4;bankIndices.push(q-4,q-3,q,q-3,q+1,q,q-2,q-1,q+2,q-1,q+3,q+2);}
   if(i>0){
    const previous=pts[i-1],current=pts[i],flowDirection=path.flowDirection===-1?-1:1,upstream=flowDirection===1?previous:current,downstream=flowDirection===1?current:previous,downhillDrop=upstream.y-downstream.y;
    if(downhillDrop>fallThreshold&&falls.length/12<maxFalls){
     const high=upstream,low=downstream,mid={x:(high.x+low.x)*.5,y:(high.y+low.y)*.5,z:(high.z+low.z)*.5};
     const tx=current.x-previous.x,tz=current.z-previous.z,tl=Math.hypot(tx,tz)||1,nx=-tz/tl,nz=tx/tl,half=path.width*.38,fb=falls.length/3;
     falls.push(mid.x+nx*half,high.y,mid.z+nz*half,mid.x-nx*half,high.y,mid.z-nz*half,mid.x+nx*half,low.y,mid.z+nz*half,mid.x-nx*half,low.y,mid.z-nz*half);fallIndices.push(fb,fb+2,fb+1,fb+1,fb+2,fb+3);
    }
   }
  }
 }
 for(let i=0;i<rockCount;i++){
  if(!valid.length)break;const path=valid[i%valid.length],index=1+Math.floor(unit(seed*19+i*13)*(path.points.length-2)),p=path.points[index],before=path.points[index-1],after=path.points[index+1],dx=after.x-before.x,dz=after.z-before.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len,side=unit(seed*23+i*17)>.5?1:-1,offset=path.width*.5+1.2+unit(seed*29+i*31)*bankWidth*1.7,x=p.x+nx*offset*side,z=p.z+nz*offset*side,fallback=p.y-.08,ground=sample(x,z,fallback);
  if(ground!==fallback||(!terrainSurfacePlan&&!terrainHeightAt)){stones.push(Object.freeze({x,y:ground+.12,z,scale:.45+unit(seed*37+i*41)*1.65,rotation:unit(seed*43+i*47)*Math.PI*2}));if(terrainSurfacePlan||terrainHeightAt)sampledStoneGround++;}else{stones.push(Object.freeze({x,y:fallback,z,scale:.45+unit(seed*37+i*41)*1.65,rotation:unit(seed*43+i*47)*Math.PI*2}));if(terrainSurfacePlan||terrainHeightAt)invalidStoneGround++;}
 }
 return Object.freeze({bankPositions:Object.freeze(banks),bankIndices:Object.freeze(bankIndices),bankRanges:Object.freeze(bankRanges),fallPositions:Object.freeze(falls),fallIndices:Object.freeze(fallIndices),stones:Object.freeze(stones),bankVertexCount:banks.length/3,fallCount:falls.length/12,rockCount:stones.length,sampledBankVertices,invalidBankSamples,sampledStoneGround,invalidStoneGround});
}
