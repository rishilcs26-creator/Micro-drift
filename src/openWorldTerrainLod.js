// Distance-based regional terrain chunks. All LODs sample the same authoritative
// height field; power-of-two grids keep shared chunk-edge vertices coincident.
const DEFAULT_SEGMENTS=Object.freeze([32,16,8,4]);
const DEFAULT_THRESHOLDS=Object.freeze([1250,2750,4250]);
function defaultNow(){return globalThis.performance?.now?.()??Date.now();}
function validLevels(segments,thresholds){
 if(!Array.isArray(segments)||segments.length!==4||segments.some((n)=>!Number.isInteger(n)||n<2||n>256||(n&(n-1))!==0))return false;
 if(!Array.isArray(thresholds)||thresholds.length!==3||thresholds.some((n)=>!Number.isFinite(n)||n<=0)||thresholds.some((n,i)=>i&&n<=thresholds[i-1]))return false;
 return true;
}
export function createRegionalTerrainLodPlan({heightAt,extent=5000,chunkSize=1000,segments=DEFAULT_SEGMENTS,thresholds=DEFAULT_THRESHOLDS,hysteresis=150}={}){
 if(typeof heightAt!=='function'||!Number.isFinite(extent)||extent<=0||!Number.isFinite(chunkSize)||chunkSize<=0||!validLevels(segments,thresholds)||!Number.isFinite(hysteresis)||hysteresis<0||Math.abs(extent*2/chunkSize-Math.round(extent*2/chunkSize))>1e-8)throw new RangeError('Regional terrain LOD settings are invalid');
 const columns=Math.round(extent*2/chunkSize),levels=segments.slice(),limits=thresholds.slice(),chunks=[];
 function levelAt(x,z){const d=Math.hypot(x,z);return d<limits[0]?0:d<limits[1]?1:d<limits[2]?2:3;}
 function nextLevel(distance,current){
  let lod=current;
  while(lod>0&&distance<limits[lod-1]-hysteresis)lod--;
  while(lod<3&&distance>limits[lod]+hysteresis)lod++;
  return lod;
 }
 function buildChunk(id,cx,cz,lod){
  const count=levels[lod],step=chunkSize/count,x0=-extent+cx*chunkSize,z0=-extent+cz*chunkSize,baseVertexCount=(count+1)*(count+1),skirtDepth=32;
  const totalVertexCount=baseVertexCount+4*(count+1),positions=new Float32Array(totalVertexCount*3),normals=new Float32Array(totalVertexCount*3),terrainCoarseNormal=new Float32Array(totalVertexCount*3),terrainCoarseHeight=new Float32Array(totalVertexCount),indices=new Uint32Array(count*count*6+4*count*6);
  let p=0;
  const normalSpacing=1;
  for(let iz=0;iz<=count;iz++)for(let ix=0;ix<=count;ix++){
   const x=x0+ix*step,z=z0+iz*step;
   const y=heightAt(x,z),left=heightAt(x-normalSpacing,z),right=heightAt(x+normalSpacing,z),back=heightAt(x,z-normalSpacing),front=heightAt(x,z+normalSpacing);
   if(![y,left,right,back,front].every(Number.isFinite))throw new RangeError('Terrain height sampler must return finite heights for surface vertices and normal samples');
   positions[p]=x;positions[p+1]=y;positions[p+2]=z;
   const dx=(right-left)/(2*normalSpacing),dz=(front-back)/(2*normalSpacing),length=Math.hypot(dx,1,dz),normalOffset=p;
   normals[normalOffset]=-dx/length;normals[normalOffset+1]=1/length;normals[normalOffset+2]=-dz/length;
   p+=3;
  }
  const stride=count+1;
  // Fine vertices morph to the exact piecewise-linear next-coarser surface.
  // Their lighting normals follow the same parent triangle interpolation.
  for(let iz=0;iz<=count;iz++)for(let ix=0;ix<=count;ix++){
   const index=iz*stride+ix,offset=index*3,x0=ix&~1,z0=iz&~1;
   if(lod===3){
    terrainCoarseHeight[index]=positions[offset+1];
    terrainCoarseNormal[offset]=normals[offset];terrainCoarseNormal[offset+1]=normals[offset+1];terrainCoarseNormal[offset+2]=normals[offset+2];
    continue;
   }
   const ix1=Math.min(count,x0+2),iz1=Math.min(count,z0+2),a=z0*stride+x0,b=z0*stride+ix1,c=iz1*stride+x0,d=iz1*stride+ix1;
   const u=(ix-x0)*.5,v=(iz-z0)*.5;
   const wa=u+v<=1?1-u-v:0,wb=u+v<=1?u:1-v,wc=u+v<=1?v:1-u,wd=u+v<=1?0:u+v-1;
   terrainCoarseHeight[index]=positions[a*3+1]*wa+positions[b*3+1]*wb+positions[c*3+1]*wc+positions[d*3+1]*wd;
   const nx=normals[a*3]*wa+normals[b*3]*wb+normals[c*3]*wc+normals[d*3]*wd;
   const ny=normals[a*3+1]*wa+normals[b*3+1]*wb+normals[c*3+1]*wc+normals[d*3+1]*wd;
   const nz=normals[a*3+2]*wa+normals[b*3+2]*wb+normals[c*3+2]*wc+normals[d*3+2]*wd;
   const length=Math.hypot(nx,ny,nz);
   if(!Number.isFinite(length)||length<=1e-8)throw new RangeError('Terrain coarse normal interpolation produced an invalid vector');
   terrainCoarseNormal[offset]=nx/length;terrainCoarseNormal[offset+1]=ny/length;terrainCoarseNormal[offset+2]=nz/length;
  }
  let k=0;
  for(let iz=0;iz<count;iz++)for(let ix=0;ix<count;ix++){
   const a=iz*stride+ix,b=a+1,c=a+stride,d=c+1;
   indices[k++]=a;indices[k++]=c;indices[k++]=b;
   indices[k++]=b;indices[k++]=c;indices[k++]=d;
  }
  // Deep perimeter skirts conceal T-junctions where adjacent chunks use
  // different power-of-two LODs, without changing the authoritative surface.
  const edges=[
   Array.from({length:count+1},(_,i)=>i),
   Array.from({length:count+1},(_,i)=>i*stride+count),
   Array.from({length:count+1},(_,i)=>count*stride+count-i),
   Array.from({length:count+1},(_,i)=>(count-i)*stride)
  ];
  let skirtVertex=baseVertexCount;
  for(const edge of edges){
   const bottoms=[];
   for(const top of edge){
    const offset=top*3,x=positions[offset],y=positions[offset+1],z=positions[offset+2];
    positions[skirtVertex*3]=x;positions[skirtVertex*3+1]=y-skirtDepth;positions[skirtVertex*3+2]=z;
    normals[skirtVertex*3]=normals[top*3];normals[skirtVertex*3+1]=normals[top*3+1];normals[skirtVertex*3+2]=normals[top*3+2];
    terrainCoarseHeight[skirtVertex]=terrainCoarseHeight[top]-skirtDepth;
    terrainCoarseNormal[skirtVertex*3]=terrainCoarseNormal[top*3];terrainCoarseNormal[skirtVertex*3+1]=terrainCoarseNormal[top*3+1];terrainCoarseNormal[skirtVertex*3+2]=terrainCoarseNormal[top*3+2];
    bottoms.push(skirtVertex++);
   }
   for(let i=0;i<count;i++){
    const a=edge[i],b=edge[i+1],c=bottoms[i],d=bottoms[i+1];
    indices[k++]=a;indices[k++]=b;indices[k++]=c;
    indices[k++]=b;indices[k++]=d;indices[k++]=c;
   }
  }
  return Object.freeze({id,cx,cz,lod,segments:count,x0,z0,positions,normals,terrainCoarseNormal,terrainCoarseHeight,indices,surfaceVertexCount:baseVertexCount,vertexCount:positions.length/3,triangleCount:indices.length/3,skirtDepth});
 }
 for(let cz=0;cz<columns;cz++)for(let cx=0;cx<columns;cx++){
  const centerX=-extent+(cx+.5)*chunkSize,centerZ=-extent+(cz+.5)*chunkSize,lod=levelAt(centerX,centerZ);
  chunks.push(buildChunk(cz*columns+cx,cx,cz,lod));
 }
 const current=new Map(chunks.map(c=>[c.id,c.lod]));
 const generation=new Map(chunks.map(c=>[c.id,0]));
 const desired=new Map(current);
 // Reuse bounded scratch storage across physics ticks to avoid per-frame typed-array
 // allocation and seed relaxation only from chunks whose sampled target changed.
 const relaxationQueue=new Int32Array(columns*columns),relaxationQueued=new Uint8Array(columns*columns);
 let relaxationInitialized=false,lastRelaxationStats=Object.freeze({visitedCount:0,enqueuedCount:0,maxPendingCount:0,queueCapacity:columns*columns});
 let lastUpdate=Object.freeze({mode:'initial',requestedCandidateCount:0,builtChunkCount:0,builtGeometryBytes:0,skippedForByteBudgetCount:0,skippedForTransientBudgetCount:0,deferredChunkCount:0,minimumDeferredGeometryBytes:null,minimumDeferredTransientGeometryBytes:null,budgetBlocked:false,transientBudgetBlocked:false,maxBuilds:0,maxBuildBytes:null,maxTransientGeometryBytes:null,estimatedPeakGeometryBytes:0,unlimitedByteBudget:true,neighbourRelaxationVisitedCount:0,neighbourRelaxationEnqueueCount:0,neighbourRelaxationMaxPendingCount:0,neighbourRelaxationQueueCapacity:columns*columns});
 function relaxDesiredNeighbours(seedCount){
  const count=columns*columns;
  let head=0,tail=seedCount%count,pending=seedCount,visitedCount=0,enqueuedCount=seedCount,maxPendingCount=pending;
  const enqueue=(id,lod)=>{
   if(desired.get(id)>lod+1){
    desired.set(id,lod+1);
    if(!relaxationQueued[id]){
     relaxationQueue[tail]=id;tail=(tail+1)%count;pending++;relaxationQueued[id]=1;
     enqueuedCount++;maxPendingCount=Math.max(maxPendingCount,pending);
    }
   }
  };
  while(pending>0){
   const id=relaxationQueue[head];head=(head+1)%count;pending--;relaxationQueued[id]=0;visitedCount++;
   const cx=id%columns,cz=Math.floor(id/columns),lod=desired.get(id);
   if(cx>0)enqueue(id-1,lod);
   if(cx+1<columns)enqueue(id+1,lod);
   if(cz>0)enqueue(id-columns,lod);
   if(cz+1<columns)enqueue(id+columns,lod);
  }
  lastRelaxationStats=Object.freeze({visitedCount,enqueuedCount,maxPendingCount,queueCapacity:count});
 }
 function collectDesired(x,z){
  let seedCount=0;
  for(let cz=0;cz<columns;cz++)for(let cx=0;cx<columns;cx++){
   const id=cz*columns+cx,centerX=-extent+(cx+.5)*chunkSize,centerZ=-extent+(cz+.5)*chunkSize,distance=Math.hypot(centerX-x,centerZ-z),previous=desired.get(id),next=nextLevel(distance,previous);
   if(next!==previous||!relaxationInitialized){
    desired.set(id,next);
    if(!relaxationQueued[id]){relaxationQueue[seedCount++]=id;relaxationQueued[id]=1;}
    // A changed coarse target can invalidate a finer neighbour even though
    // the changed chunk itself cannot push that neighbour through the one-sided
    // fine-to-coarse relaxation rule. Revisit its four neighbours as seeds.
    if(cx>0&&!relaxationQueued[id-1]){relaxationQueue[seedCount++]=id-1;relaxationQueued[id-1]=1;}
    if(cx+1<columns&&!relaxationQueued[id+1]){relaxationQueue[seedCount++]=id+1;relaxationQueued[id+1]=1;}
    if(cz>0&&!relaxationQueued[id-columns]){relaxationQueue[seedCount++]=id-columns;relaxationQueued[id-columns]=1;}
    if(cz+1<columns&&!relaxationQueued[id+columns]){relaxationQueue[seedCount++]=id+columns;relaxationQueued[id+columns]=1;}
   }
  }
  relaxationInitialized=true;
  relaxDesiredNeighbours(seedCount);
  const candidates=[];
  for(let cz=0;cz<columns;cz++)for(let cx=0;cx<columns;cx++){
   const id=cz*columns+cx,lod=desired.get(id),centerX=-extent+(cx+.5)*chunkSize,centerZ=-extent+(cz+.5)*chunkSize,distance=Math.hypot(centerX-x,centerZ-z);
   if(current.get(id)!==lod)candidates.push({id,cx,cz,lod,distance});
  }
  candidates.sort((a,b)=>a.distance-b.distance||a.id-b.id);
  return candidates;
 }
 function update(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return [];
  const candidates=collectDesired(x,z),changed=[];
  let builtBytes=0;
  for(const candidate of candidates){
   const rebuilt=buildChunk(candidate.id,candidate.cx,candidate.cz,candidate.lod);
   current.set(candidate.id,candidate.lod);desired.set(candidate.id,candidate.lod);
   generation.set(candidate.id,(generation.get(candidate.id)||0)+1);
   changed.push(rebuilt);builtBytes+=geometryBytes(candidate.lod);
  }
  lastUpdate=Object.freeze({mode:'unbudgeted',requestedCandidateCount:candidates.length,builtChunkCount:changed.length,builtGeometryBytes:builtBytes,skippedForByteBudgetCount:0,deferredChunkCount:0,minimumDeferredGeometryBytes:null,budgetBlocked:false,maxBuilds:candidates.length,maxBuildBytes:null,unlimitedByteBudget:true,neighbourRelaxationVisitedCount:lastRelaxationStats.visitedCount,neighbourRelaxationEnqueueCount:lastRelaxationStats.enqueuedCount,neighbourRelaxationMaxPendingCount:lastRelaxationStats.maxPendingCount,neighbourRelaxationQueueCapacity:lastRelaxationStats.queueCapacity});
  return changed;
 }
 function updateBudgeted(x,z,{maxBuilds=2,maxBuildBytes=Infinity,maxTransientGeometryBytes=Infinity,maxMillisecondsPerTick=Infinity,now=defaultNow}={}){
  if(!Number.isFinite(x)||!Number.isFinite(z))return [];
  if(!Number.isInteger(maxBuilds)||maxBuilds<1||maxBuilds>100)throw new RangeError('Terrain LOD maxBuilds must be an integer from 1 to 100');
  if(!(maxBuildBytes===Infinity||(Number.isFinite(maxBuildBytes)&&maxBuildBytes>0)))throw new RangeError('Terrain LOD maxBuildBytes must be positive and finite, or Infinity');
  if(!(maxTransientGeometryBytes===Infinity||(Number.isFinite(maxTransientGeometryBytes)&&maxTransientGeometryBytes>0)))throw new RangeError('Terrain LOD maxTransientGeometryBytes must be positive and finite, or Infinity');
  if(!(maxMillisecondsPerTick===Infinity||(Number.isFinite(maxMillisecondsPerTick)&&maxMillisecondsPerTick>0))||typeof now!=='function')throw new RangeError('Terrain LOD wall-time budget must be positive and finite, or Infinity, with a clock function');
  let lastClock=now();
  if(!Number.isFinite(lastClock))throw new RangeError('Terrain LOD clock must return finite monotonic milliseconds');
  const startedAt=lastClock,readClock=()=>{const value=now();if(!Number.isFinite(value))throw new RangeError('Terrain LOD clock must return finite monotonic milliseconds');lastClock=Math.max(lastClock,value);return lastClock;};
  const candidates=collectDesired(x,z),changed=[];
  let builtBytes=0,skippedForByteBudgetCount=0,skippedForTransientBudgetCount=0,minimumDeferredGeometryBytes=Infinity,minimumDeferredTransientGeometryBytes=Infinity,wallTimeDeferredChunkCount=0;
  let activeGeometryBytes=0;
  for(const lod of current.values())activeGeometryBytes+=geometryBytes(lod);
  let estimatedPeakGeometryBytes=activeGeometryBytes;
  for(const candidate of candidates){
   if(changed.length>=maxBuilds)break;
   if(readClock()-startedAt>=maxMillisecondsPerTick){wallTimeDeferredChunkCount=candidates.length-changed.length-skippedForByteBudgetCount-skippedForTransientBudgetCount;break;}
   const candidateBytes=geometryBytes(candidate.lod);
   if(builtBytes+candidateBytes>maxBuildBytes){skippedForByteBudgetCount++;minimumDeferredGeometryBytes=Math.min(minimumDeferredGeometryBytes,candidateBytes);continue;}
   const candidatePeakBytes=activeGeometryBytes+builtBytes+candidateBytes;
   if(candidatePeakBytes>maxTransientGeometryBytes){skippedForTransientBudgetCount++;minimumDeferredTransientGeometryBytes=Math.min(minimumDeferredTransientGeometryBytes,candidatePeakBytes);continue;}
   const previousLod=current.get(candidate.id),replacementGeneration=(generation.get(candidate.id)||0)+1;
   const rebuilt=buildChunk(candidate.id,candidate.cx,candidate.cz,candidate.lod);
   current.set(candidate.id,candidate.lod);generation.set(candidate.id,replacementGeneration);
   changed.push(Object.freeze({...rebuilt,previousLod,generation:replacementGeneration}));
   builtBytes+=candidateBytes;
   estimatedPeakGeometryBytes=Math.max(estimatedPeakGeometryBytes,activeGeometryBytes+builtBytes);
  }
  const elapsedMilliseconds=readClock()-startedAt,deferredChunkCount=candidates.length-changed.length,budgetBlocked=deferredChunkCount>0&&changed.length===0&&skippedForByteBudgetCount>0,transientBudgetBlocked=deferredChunkCount>0&&changed.length===0&&skippedForTransientBudgetCount>0;
  lastUpdate=Object.freeze({mode:'budgeted',requestedCandidateCount:candidates.length,builtChunkCount:changed.length,builtGeometryBytes:builtBytes,skippedForByteBudgetCount,skippedForTransientBudgetCount,wallTimeDeferredChunkCount,deferredChunkCount,minimumDeferredGeometryBytes:Number.isFinite(minimumDeferredGeometryBytes)?minimumDeferredGeometryBytes:null,minimumDeferredTransientGeometryBytes:Number.isFinite(minimumDeferredTransientGeometryBytes)?minimumDeferredTransientGeometryBytes:null,budgetBlocked,transientBudgetBlocked,maxBuilds,maxBuildBytes:Number.isFinite(maxBuildBytes)?maxBuildBytes:null,maxTransientGeometryBytes:Number.isFinite(maxTransientGeometryBytes)?maxTransientGeometryBytes:null,estimatedPeakGeometryBytes,unlimitedByteBudget:maxBuildBytes===Infinity,maxMillisecondsPerTick:Number.isFinite(maxMillisecondsPerTick)?maxMillisecondsPerTick:null,unlimitedWallTimeBudget:maxMillisecondsPerTick===Infinity,elapsedMilliseconds,wallTimeBudgetExceeded:wallTimeDeferredChunkCount>0,neighbourRelaxationVisitedCount:lastRelaxationStats.visitedCount,neighbourRelaxationEnqueueCount:lastRelaxationStats.enqueuedCount,neighbourRelaxationMaxPendingCount:lastRelaxationStats.maxPendingCount,neighbourRelaxationQueueCapacity:lastRelaxationStats.queueCapacity});
  return changed;
 }
 function getCurrentLod(id){return current.get(id);}
 // Revert planner state when a staged geometry replacement cannot be applied to the scene.
 // Desired LOD remains unchanged so the same chunk is eligible for a later retry.
 function rollbackChanged(chunks=[]){
  if(!Array.isArray(chunks))throw new TypeError('Terrain LOD rollback requires a chunk array');
  let rolledBack=0;
  for(const chunk of chunks){
   if(!chunk||!Number.isSafeInteger(chunk.id)||!Number.isInteger(chunk.lod)||!Number.isInteger(chunk.previousLod)||!Number.isSafeInteger(chunk.generation)||chunk.previousLod<0||chunk.previousLod>=levels.length)continue;
   if(current.get(chunk.id)!==chunk.lod||generation.get(chunk.id)!==chunk.generation)continue;
   current.set(chunk.id,chunk.previousLod);generation.set(chunk.id,chunk.generation+1);rolledBack++;
  }
  return rolledBack;
 }
 function getPendingCount(){
  let pending=0;
  for(const [id,lod] of desired)if(current.get(id)!==lod)pending++;
  return pending;
 }
 function geometryBytes(lod){
  const count=levels[lod],vertices=(count+1)*(count+1)+4*(count+1),indices=count*count*6+4*count*6;
  return vertices*3*Float32Array.BYTES_PER_ELEMENT*3+vertices*Float32Array.BYTES_PER_ELEMENT+indices*Uint32Array.BYTES_PER_ELEMENT;
 }
 function adjacencyStats(levelMap){
  let adjacentPairs=0,discontinuityCount=0,maxAdjacentLodDelta=0;
  for(let cz=0;cz<columns;cz++)for(let cx=0;cx<columns;cx++){
   const id=cz*columns+cx,lod=levelMap.get(id);
   if(cx+1<columns){const next=levelMap.get(id+1);if(Number.isInteger(lod)&&Number.isInteger(next)){const delta=Math.abs(lod-next);adjacentPairs++;maxAdjacentLodDelta=Math.max(maxAdjacentLodDelta,delta);if(delta>1)discontinuityCount++;}}
   if(cz+1<columns){const next=levelMap.get(id+columns);if(Number.isInteger(lod)&&Number.isInteger(next)){const delta=Math.abs(lod-next);adjacentPairs++;maxAdjacentLodDelta=Math.max(maxAdjacentLodDelta,delta);if(delta>1)discontinuityCount++;}}
  }
  return {adjacentPairs,discontinuityCount,maxAdjacentLodDelta};
 }
 function getStats(){
  const lodCounts=[0,0,0,0];let activeGeometryBytes=0,desiredGeometryBytes=0,pendingReplacementBytes=0,pending=0;
  for(const [id,lod] of current){lodCounts[lod]++;activeGeometryBytes+=geometryBytes(lod);const target=desired.get(id);desiredGeometryBytes+=geometryBytes(target);if(target!==lod){pending++;pendingReplacementBytes+=geometryBytes(target);}}
  const activeAdjacency=adjacencyStats(current),desiredAdjacency=adjacencyStats(desired);
  return Object.freeze({chunkCount:current.size,pendingChunks:pending,lodCounts:Object.freeze(lodCounts),activeGeometryBytes,desiredGeometryBytes,queuedReplacementBytes:pendingReplacementBytes,lastUpdate,maxChunkGeometryBytes:Math.max(...levels.map((_,lod)=>geometryBytes(lod))),activeAdjacentChunkPairs:activeAdjacency.adjacentPairs,activeLodDiscontinuityCount:activeAdjacency.discontinuityCount,maxActiveAdjacentLodDelta:activeAdjacency.maxAdjacentLodDelta,desiredAdjacentChunkPairs:desiredAdjacency.adjacentPairs,desiredLodDiscontinuityCount:desiredAdjacency.discontinuityCount,maxDesiredAdjacentLodDelta:desiredAdjacency.maxAdjacentLodDelta});
 }
 return Object.freeze({extent,chunkSize,columns,hysteresis,chunks:Object.freeze(chunks),segments:Object.freeze(levels),thresholds:Object.freeze(limits),update,updateBudgeted,rollbackChanged,getPendingCount,getCurrentLod,getStats,buildChunk});
}
