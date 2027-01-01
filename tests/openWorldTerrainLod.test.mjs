import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegionalTerrainLodPlan} from '../src/openWorldTerrainLod.js';

const heightAt=(x,z)=>Math.sin(x*.0017)*7+Math.cos(z*.0013)*11+Math.sin((x-z)*.0009)*3;

test('regional terrain LOD covers the complete map with bounded power-of-two chunk grids',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 assert.equal(plan.columns,8);assert.equal(plan.chunks.length,64);
 assert.deepEqual(plan.segments,[32,16,8,4]);
 assert.ok(plan.chunks.every(c=>c.surfaceVertexCount===(c.segments+1)**2));
 assert.ok(plan.chunks.every(c=>c.terrainCoarseHeight.length===c.vertexCount));
 assert.ok(plan.chunks.every(c=>c.terrainCoarseNormal.length===c.positions.length));
 assert.ok(plan.chunks.every(c=>Array.from(c.terrainCoarseHeight).every(Number.isFinite)));
 assert.ok(plan.chunks.every(c=>c.vertexCount===c.surfaceVertexCount+4*(c.segments+1)));
 assert.ok(plan.chunks.every(c=>c.skirtDepth===32));
 assert.ok(plan.chunks.every(c=>c.triangleCount===c.segments*c.segments*2+8*c.segments));
 const bounds=plan.chunks.reduce((b,c)=>({minX:Math.min(b.minX,c.x0),maxX:Math.max(b.maxX,c.x0+plan.chunkSize),minZ:Math.min(b.minZ,c.z0),maxZ:Math.max(b.maxZ,c.z0+plan.chunkSize)}),{minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity});
 assert.deepEqual(bounds,{minX:-2000,maxX:2000,minZ:-2000,maxZ:2000});
});

test('player movement promotes nearby chunks and demotes distant chunks without rebuilding unchanged LODs',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const first=plan.update(1750,0);
 assert.ok(first.length>0);
 const near=first.find(c=>c.x0<=1750&&c.x0+500>1750&&c.z0<=0&&c.z0+500>0);
 assert.ok(near&&near.lod===0,'chunk around the player should use highest detail');
 assert.deepEqual(plan.update(1750,0),[],'stationary player should not rebuild terrain chunks');
 const far=plan.chunks.find(c=>c.x0===-2000&&c.z0===-500);
 const moved=plan.update(-1750,0);
 assert.ok(moved.some(c=>c.id===far.id&&c.lod===0),'detail should follow the player across the region');
});

test('adjacent chunk borders sample identical world-space heights across different LODs',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500,segments:[32,16,8,4],thresholds:[300,700,1200]});
 const left=plan.chunks.find(c=>c.cx===0&&c.cz===1);
 const right=plan.chunks.find(c=>c.cx===1&&c.cz===1);
 assert.notEqual(left.lod,right.lod);
 const rightEdge=(chunk)=>{const out=[];for(let i=0;i<=chunk.segments;i++){const index=(i*(chunk.segments+1)+chunk.segments)*3;out.push([chunk.positions[index+1],chunk.positions[index+2]]);}return out;};
 const leftEdge=(chunk)=>{const out=[];for(let i=0;i<=chunk.segments;i++){const index=i*(chunk.segments+1)*3;out.push([chunk.positions[index+1],chunk.positions[index+2]]);}return out;};
 const a=rightEdge(left),b=leftEdge(right);
 assert.equal(a[0][1],b[0][1]);assert.equal(a[a.length-1][1],b[b.length-1][1]);
 for(const [y,z] of a){assert.ok(Math.abs(y-heightAt(-500,z))<1e-5);}
});

test('terrain LOD uses world-space finite-difference normals that match across different chunk LODs',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500,segments:[32,16,8,4],thresholds:[300,700,1200]});
 const left=plan.chunks.find(c=>c.cx===0&&c.cz===1),right=plan.chunks.find(c=>c.cx===1&&c.cz===1);
 assert.notEqual(left.lod,right.lod);
 for(let i=0;i<=left.segments;i+=2){
  const leftIndex=(i*(left.segments+1)+left.segments)*3;
  const z=left.positions[leftIndex+2];
  const rightRow=Math.round((z-right.z0)/(500/right.segments));
  const rightIndex=(rightRow*(right.segments+1))*3;
  assert.ok(Math.abs(left.positions[leftIndex+2]-right.positions[rightIndex+2])<1e-5);
  for(let axis=0;axis<3;axis++)assert.ok(Math.abs(left.normals[leftIndex+axis]-right.normals[rightIndex+axis])<1e-6,'shared edge normals must be LOD-independent');
  for(let axis=0;axis<3;axis++)assert.ok(Math.abs(right.terrainCoarseNormal[rightIndex+axis]-left.normals[leftIndex+axis])<1e-6,'fine chunk morph normals must converge to the adjacent coarse chunk edge normals');
 }
 for(const chunk of plan.chunks){
  assert.equal(chunk.normals.length,chunk.positions.length);
  assert.equal(chunk.terrainCoarseNormal.length,chunk.positions.length);
  for(let i=0;i<chunk.normals.length;i+=3){
   const length=Math.hypot(chunk.normals[i],chunk.normals[i+1],chunk.normals[i+2]);
   assert.ok(Number.isFinite(length)&&Math.abs(length-1)<1e-5,'all surface and skirt normals must be finite unit vectors');
   const coarseLength=Math.hypot(chunk.terrainCoarseNormal[i],chunk.terrainCoarseNormal[i+1],chunk.terrainCoarseNormal[i+2]);
   assert.ok(Number.isFinite(coarseLength)&&Math.abs(coarseLength-1)<1e-5,'all coarse morph normals must be finite unit vectors');
  }
 }
});

test('invalid dimensions, segment ladders and thresholds are rejected',()=>{
 assert.throws(()=>createRegionalTerrainLodPlan({heightAt:null}),RangeError);
 assert.throws(()=>createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:300}),RangeError);
 assert.throws(()=>createRegionalTerrainLodPlan({heightAt,segments:[32,12,8,4]}),RangeError);
 assert.throws(()=>createRegionalTerrainLodPlan({heightAt,thresholds:[500,400,900]}),RangeError);
});

test('regional chunk LOD preserves the shared height sampler at exact mesh vertices',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500,segments:[32,16,8,4],thresholds:[300,700,1200]});
 for(const chunk of plan.chunks){
  const stride=chunk.segments+1;
  for(let iz=0;iz<=chunk.segments;iz+=Math.max(1,Math.floor(chunk.segments/4))){
   for(let ix=0;ix<=chunk.segments;ix+=Math.max(1,Math.floor(chunk.segments/4))){
    const index=(iz*stride+ix)*3,x=chunk.positions[index],y=chunk.positions[index+1],z=chunk.positions[index+2];
    assert.ok(Math.abs(y-heightAt(x,z))<1e-5);
   }
  }
 }
});

test('terrain LOD hysteresis prevents repeated rebuilds near distance thresholds',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800],hysteresis:100});
 const target=plan.chunks.find(c=>c.cx===4&&c.cz===4);
 let current=target.lod;
 const level=(x)=>{const changed=plan.update(x,250).find(c=>c.id===target.id);if(changed)current=changed.lod;return current;};
 assert.equal(level(250),0);
 assert.equal(level(-401),0,'do not demote inside the outer hysteresis band');
 assert.equal(level(-451),1,'demote only beyond the outer band');
 assert.equal(level(-401),1,'do not promote inside the inner hysteresis band');
 assert.equal(level(-249),0,'promote only inside the inner band');
 assert.equal(plan.hysteresis,100);
});

test('negative or non-finite terrain LOD hysteresis is rejected',()=>{
 assert.throws(()=>createRegionalTerrainLodPlan({heightAt,hysteresis:-1}),RangeError);
 assert.throws(()=>createRegionalTerrainLodPlan({heightAt,hysteresis:Infinity}),RangeError);
});

test('budgeted terrain rebuilds prioritize nearby chunks and converge without exceeding the frame budget',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const first=plan.updateBudgeted(1750,0,{maxBuilds:1});
 assert.equal(first.length,1);
 assert.ok(plan.getPendingCount()>0);
 let total=first.length,guard=0;
 while(plan.getPendingCount()>0&&guard++<100){
  const batch=plan.updateBudgeted(1750,0,{maxBuilds:2});
  assert.ok(batch.length<=2,'each update must respect its geometry-build budget');
  total+=batch.length;
 }
 assert.equal(plan.getPendingCount(),0);
 assert.ok(total>1&&total<=plan.chunks.length);
 const near=plan.chunks.find(c=>c.cx===7&&c.cz===4);
 assert.equal(plan.getCurrentLod(near.id),0,'the nearest region should converge to the highest terrain detail');
 assert.deepEqual(plan.updateBudgeted(1750,0,{maxBuilds:2}),[],'stable positions must not rebuild chunks');
});

test('budgeted terrain rebuilds retarget cleanly when the player reverses direction mid-stream',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 plan.updateBudgeted(1750,0,{maxBuilds:1});
 const reversed=plan.updateBudgeted(-1750,0,{maxBuilds:1});
 assert.equal(reversed.length,1);
 let guard=0;
 while(plan.getPendingCount()>0&&guard++<100)plan.updateBudgeted(-1750,0,{maxBuilds:3});
 assert.equal(plan.getPendingCount(),0);
 const west=plan.chunks.find(c=>c.cx===0&&c.cz===4);
 assert.equal(plan.getCurrentLod(west.id),0,'the new player region must receive highest detail');
 assert.deepEqual(plan.updateBudgeted(-1750,0,{maxBuilds:3}),[]);
});

test('budgeted terrain update rejects invalid build budgets',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 assert.throws(()=>plan.updateBudgeted(0,0,{maxBuilds:0}),RangeError);
 assert.throws(()=>plan.updateBudgeted(0,0,{maxBuilds:1.5}),RangeError);
 assert.throws(()=>plan.updateBudgeted(0,0,{maxBuilds:101}),RangeError);
 assert.equal(plan.updateBudgeted(Number.NaN,0).length,0);
});

test('terrain LOD rejects non-finite height samples instead of publishing corrupt vertices',()=>{
 for(const invalid of [NaN,Infinity,-Infinity]){
  assert.throws(()=>createRegionalTerrainLodPlan({heightAt:()=>invalid,extent:500,chunkSize:500}),RangeError);
 }
});

test('failed terrain chunk rebuild leaves the active LOD state unchanged and retryable',()=>{
 let invalid=false;
 const sampler=(x,z)=>invalid?NaN:heightAt(x,z);
 const plan=createRegionalTerrainLodPlan({heightAt:sampler,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const target=plan.chunks.find(c=>c.cx===7&&c.cz===4);
 const previous=plan.getCurrentLod(target.id);
 invalid=true;
 assert.throws(()=>plan.updateBudgeted(1750,0,{maxBuilds:1}),RangeError);
 assert.equal(plan.getCurrentLod(target.id),previous,'failed geometry must not be marked active');
 assert.ok(plan.getPendingCount()>0,'failed work must remain pending');
 invalid=false;
 const rebuilt=plan.updateBudgeted(1750,0,{maxBuilds:1});
 assert.equal(rebuilt.length,1);
 assert.equal(plan.getCurrentLod(rebuilt[0].id),rebuilt[0].lod);
});

test('terrain LOD stats report active and desired geometry memory across budgeted rebuilds',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const initial=plan.getStats();
 assert.equal(initial.chunkCount,64);
 assert.equal(initial.pendingChunks,0);
 assert.equal(initial.lodCounts.reduce((sum,count)=>sum+count,0),64);
 assert.ok(initial.activeGeometryBytes>0);
 assert.equal(initial.activeGeometryBytes,initial.desiredGeometryBytes);
 assert.equal(initial.queuedReplacementBytes,0);
 plan.updateBudgeted(1750,0,{maxBuilds:1});
 const queued=plan.getStats();
 assert.ok(queued.pendingChunks>0);
 assert.equal(queued.pendingChunks,plan.getPendingCount());
 assert.equal(queued.lodCounts.reduce((sum,count)=>sum+count,0),64);
 assert.ok(queued.desiredGeometryBytes>0);
 assert.ok(queued.queuedReplacementBytes>=0);
 assert.ok(Object.isFrozen(queued)&&Object.isFrozen(queued.lodCounts));
 let guard=0;
 while(plan.getPendingCount()>0&&guard++<100)plan.updateBudgeted(1750,0,{maxBuilds:4});
 const settled=plan.getStats();
 assert.equal(settled.pendingChunks,0);
 assert.equal(settled.activeGeometryBytes,settled.desiredGeometryBytes);
 assert.equal(settled.queuedReplacementBytes,0);
});


test('terrain LOD stats audit active and desired edge-neighbour level continuity',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const stats=plan.getStats();
 assert.equal(stats.activeAdjacentChunkPairs,112);
 assert.equal(stats.desiredAdjacentChunkPairs,112);
 assert.equal(stats.activeLodDiscontinuityCount,0);
 assert.equal(stats.desiredLodDiscontinuityCount,0);
 assert.ok(stats.maxActiveAdjacentLodDelta<=1);
 assert.ok(stats.maxDesiredAdjacentLodDelta<=1);
});

test('terrain LOD adjacency audit exposes multi-level jumps for coarse chunk layouts',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500,segments:[32,16,8,4],thresholds:[350,500,650]});
 const stats=plan.getStats();
 assert.ok(stats.activeLodDiscontinuityCount>0);
 assert.ok(stats.maxActiveAdjacentLodDelta>1);
 assert.equal(stats.activeAdjacentChunkPairs,24);
});


test('terrain LOD byte budget skips oversized replacements while building affordable chunks',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const batch=plan.updateBudgeted(1750,0,{maxBuilds:64,maxBuildBytes:3000});
 const bytes=batch.reduce((sum,chunk)=>sum+chunk.positions.byteLength*2+chunk.terrainCoarseNormal.byteLength+chunk.terrainCoarseHeight.byteLength+chunk.indices.byteLength,0);
 assert.ok(batch.length>0,'affordable coarse replacements should still progress');
 assert.ok(batch.every(chunk=>chunk.segments===4),'high-detail replacements must be deferred when they exceed the byte budget');
 assert.ok(bytes<=3000,'actual newly built geometry must stay inside the byte budget');
 assert.ok(plan.getPendingCount()>0,'deferred high-detail work remains queued');
 let guard=0;
 while(plan.getPendingCount()>0&&guard++<100)plan.updateBudgeted(1750,0,{maxBuilds:8});
 assert.equal(plan.getPendingCount(),0,'unbounded byte budget should drain the remaining work');
});

test('terrain LOD byte budget rejects zero, negative and non-finite limits',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 for(const maxBuildBytes of [0,-1,NaN,-Infinity]){
  assert.throws(()=>plan.updateBudgeted(0,0,{maxBuildBytes}),RangeError);
 }
 assert.deepEqual(plan.updateBudgeted(0,0,{maxBuildBytes:Infinity}),[]);
});


test('terrain LOD scheduler telemetry reports built bytes and deferred byte-budget candidates',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const first=plan.updateBudgeted(1750,0,{maxBuilds:4,maxBuildBytes:3000});
 assert.ok(first.length>0);
 const stats=plan.getStats(),last=stats.lastUpdate;
 assert.equal(last.mode,'budgeted');assert.ok(last.requestedCandidateCount>=last.builtChunkCount);assert.equal(last.builtChunkCount,first.length);
 assert.ok(last.builtGeometryBytes<=3000);assert.ok(last.skippedForByteBudgetCount>0);
 assert.equal(last.deferredChunkCount,last.requestedCandidateCount-last.builtChunkCount);
 assert.equal(last.maxBuilds,4);assert.equal(last.maxBuildBytes,3000);assert.ok(Object.isFrozen(last));assert.ok(stats.pendingChunks>0);
});
test('terrain LOD scheduler telemetry resets deferred counts after convergence',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 let guard=0;
 while(plan.getPendingCount()===0&&guard++<1)plan.updateBudgeted(900,0,{maxBuilds:1,maxBuildBytes:Infinity});
 while(plan.getPendingCount()>0&&guard++<100)plan.updateBudgeted(900,0,{maxBuilds:4,maxBuildBytes:Infinity});
 assert.equal(plan.getPendingCount(),0);
 plan.updateBudgeted(900,0,{maxBuilds:4,maxBuildBytes:Infinity});
 const stats=plan.getStats();
 assert.equal(stats.lastUpdate.mode,'budgeted');assert.equal(stats.lastUpdate.requestedCandidateCount,0);assert.equal(stats.lastUpdate.builtChunkCount,0);assert.equal(stats.lastUpdate.deferredChunkCount,0);
});


test('terrain LOD scheduler flags a byte-budget stall and reports the minimum deferred chunk size',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const result=plan.updateBudgeted(1750,0,{maxBuilds:4,maxBuildBytes:1});
 assert.deepEqual(result,[]);
 const stats=plan.getStats(),last=stats.lastUpdate;
 assert.ok(stats.pendingChunks>0);
 assert.equal(last.builtChunkCount,0);
 assert.equal(last.budgetBlocked,true);
 assert.ok(last.minimumDeferredGeometryBytes>1);
 assert.ok(last.minimumDeferredGeometryBytes>0);
 assert.equal(last.deferredChunkCount,last.requestedCandidateCount);
 assert.ok(Object.isFrozen(last));
});
test('terrain LOD scheduler clears byte-budget stall after the budget becomes sufficient',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 plan.updateBudgeted(1750,0,{maxBuilds:4,maxBuildBytes:1});
 const blocked=plan.getStats().lastUpdate;
 const first=plan.updateBudgeted(1750,0,{maxBuilds:1,maxBuildBytes:50000});
 assert.equal(blocked.budgetBlocked,true);
 assert.equal(first.length,1);
 assert.equal(plan.getStats().lastUpdate.budgetBlocked,false);
});


test('terrain LOD desired neighbour relaxation limits adjacent chunks to one LOD level after player movement',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[350,500,650],hysteresis:0});
 plan.updateBudgeted(1750,0,{maxBuilds:1});
 const stats=plan.getStats();
 assert.equal(stats.desiredLodDiscontinuityCount,0);
 assert.ok(stats.maxDesiredAdjacentLodDelta<=1);
 assert.ok(stats.pendingChunks>0);
 let guard=0;
 while(plan.getPendingCount()>0&&guard++<100)plan.updateBudgeted(1750,0,{maxBuilds:8});
 assert.equal(plan.getPendingCount(),0);
 const settled=plan.getStats();
 assert.equal(settled.activeLodDiscontinuityCount,0);
 assert.ok(settled.maxActiveAdjacentLodDelta<=1);
});
test('terrain LOD neighbour relaxation retains highest detail at the player chunk',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[350,500,650],hysteresis:0});
 plan.updateBudgeted(1750,0,{maxBuilds:1});
 const playerChunk=plan.chunks.find(c=>c.x0<=1750&&c.x0+500>1750&&c.z0<=0&&c.z0+500>0);
 assert.equal(plan.getStats().desiredLodDiscontinuityCount,0);
 assert.equal(plan.getCurrentLod(playerChunk.id),playerChunk.lod);
 let guard=0;
 while(plan.getPendingCount()>0&&guard++<100)plan.updateBudgeted(1750,0,{maxBuilds:8});
 assert.equal(plan.getCurrentLod(playerChunk.id),0);
});


test('terrain LOD wall-time budget defers remaining candidates after the current indivisible build',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 let clock=0;
 const changed=plan.updateBudgeted(1750,0,{maxBuilds:8,maxBuildBytes:Infinity,maxMillisecondsPerTick:2,now:()=>clock++});
 const last=plan.getStats().lastUpdate;
 assert.equal(changed.length,1);
 assert.ok(last.wallTimeDeferredChunkCount>0);
 assert.equal(last.deferredChunkCount,last.requestedCandidateCount-last.builtChunkCount);
 assert.equal(last.maxMillisecondsPerTick,2);
 assert.ok(last.elapsedMilliseconds>=2);
 assert.ok(last.wallTimeBudgetExceeded);
});
test('terrain LOD wall-time budget preserves work when no candidate may start',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 let clock=0;
 const changed=plan.updateBudgeted(1750,0,{maxBuilds:8,maxBuildBytes:Infinity,maxMillisecondsPerTick:1,now:()=>clock++});
 assert.equal(changed.length,0);
 assert.ok(plan.getPendingCount()>0);
 assert.ok(plan.getStats().lastUpdate.wallTimeDeferredChunkCount>0);
});
test('terrain LOD rejects malformed wall-time budgets and clocks',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 assert.throws(()=>plan.updateBudgeted(900,0,{maxMillisecondsPerTick:0}),RangeError);
 assert.throws(()=>plan.updateBudgeted(900,0,{maxMillisecondsPerTick:10,now:null}),RangeError);
});


test('terrain LOD wall-time scheduler rejects non-finite clock readings and clamps backwards clocks',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 assert.throws(()=>plan.updateBudgeted(1750,0,{maxMillisecondsPerTick:2,now:()=>NaN}),/clock must return finite/);
 const values=[10,9,8,7,6,5,4,3,2,1,0,0,0,0,0,0,0,0,0,0];
 const changed=plan.updateBudgeted(1750,0,{maxBuilds:1,maxBuildBytes:Infinity,maxMillisecondsPerTick:2,now:()=>values.shift()??0});
 assert.equal(changed.length,1,'backwards clock readings are clamped rather than granting an unbounded loop');
 assert.equal(plan.getStats().lastUpdate.elapsedMilliseconds,0);
});


test('terrain LOD reports a wall-time budget stop when elapsed time exactly reaches the allowance',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const times=[0,2,2];
 const changed=plan.updateBudgeted(1750,0,{maxBuilds:10,maxBuildBytes:Infinity,maxMillisecondsPerTick:2,now:()=>times.shift()??2});
 const stats=plan.getStats();
 assert.equal(changed.length,0);
 assert.equal(stats.lastUpdate.elapsedMilliseconds,2);
 assert.equal(stats.lastUpdate.wallTimeBudgetExceeded,true);
 assert.ok(stats.lastUpdate.wallTimeDeferredChunkCount>0);
 assert.equal(stats.pendingChunks,stats.lastUpdate.wallTimeDeferredChunkCount);
});


test('terrain LOD neighbour relaxation propagates a long distance-detail wave across the full grid',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:5000,chunkSize:500,segments:[32,16,8,4],thresholds:[500,1000,1500],hysteresis:0});
 plan.update(5000,5000);
 const stats=plan.getStats();
 assert.equal(stats.desiredLodDiscontinuityCount,0);
 assert.equal(stats.maxDesiredAdjacentLodDelta,1);
 assert.equal(stats.desiredAdjacentChunkPairs,760);
});


test('terrain LOD reuses bounded neighbour-relaxation storage and skips unchanged propagation',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 plan.updateBudgeted(1750,0,{maxBuilds:1});
 let stats=plan.getStats().lastUpdate;
 assert.ok(stats.neighbourRelaxationVisitedCount>0,'initial continuity is established across the complete grid');
 assert.ok(stats.neighbourRelaxationMaxPendingCount<=stats.neighbourRelaxationQueueCapacity,'pending work never exceeds reusable queue capacity');
 assert.equal(stats.neighbourRelaxationQueueCapacity,plan.chunks.length);
 plan.updateBudgeted(1750,0,{maxBuilds:1});
 stats=plan.getStats().lastUpdate;
 assert.equal(stats.neighbourRelaxationVisitedCount,0,'stationary player with unchanged targets needs no neighbour propagation');
 assert.equal(stats.neighbourRelaxationEnqueueCount,0);
 plan.updateBudgeted(-1750,0,{maxBuilds:1});
 stats=plan.getStats().lastUpdate;
 assert.ok(stats.neighbourRelaxationVisitedCount>0,'movement seeds only newly changed targets and propagates their affected neighbours');
 assert.ok(stats.neighbourRelaxationMaxPendingCount<=stats.neighbourRelaxationQueueCapacity);
});


test('128-segment near-field chunks fit the production rebuild budget with normal-buffer accounting',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[128,64,32,16],thresholds:[600,1200,1800]});
 assert.ok(plan.chunks.some(chunk=>chunk.segments===128),'highest terrain tier is generated');
 const budget=1664*1024;
 const changed=plan.updateBudgeted(1750,250,{maxBuilds:2,maxBuildBytes:budget,maxMillisecondsPerTick:Infinity,now:()=>0});
 const target=changed.find(chunk=>chunk.cx===7&&chunk.cz===4);
 assert.ok(target&&target.segments===128,'near-player chunk must promote to 128 segments');
 const bytes=changed.reduce((sum,chunk)=>sum+chunk.positions.byteLength*2+chunk.terrainCoarseNormal.byteLength+chunk.terrainCoarseHeight.byteLength+chunk.indices.byteLength,0);
 assert.ok(bytes<=budget,'position, fine/coarse normal, morph-height and index buffers fit the configured budget');
 assert.equal(plan.getStats().lastUpdate.budgetBlocked,false);
 assert.equal(plan.getStats().maxChunkGeometryBytes,(129*129+4*129)*3*4*3+(129*129+4*129)*4+(128*128*6+4*128*6)*4);
});

test('high-fidelity terrain accepts 256-segment near-field chunks and preserves exact sampler heights',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:500,chunkSize:500,segments:[256,128,64,32],thresholds:[600,1200,1800]});
 assert.equal(plan.segments[0],256);
 assert.equal(plan.chunks.length,4);
 assert.ok(plan.chunks.every(chunk=>chunk.segments===256));
 assert.ok(plan.chunks.every(chunk=>chunk.surfaceVertexCount===257*257));
 for(const chunk of plan.chunks){
  for(const index of [0,128,256,257*128,257*256,257*257-1]){
   const offset=index*3,x=chunk.positions[offset],y=chunk.positions[offset+1],z=chunk.positions[offset+2];
   assert.ok(Math.abs(y-heightAt(x,z))<1e-5);
  }
 }
 assert.throws(()=>createRegionalTerrainLodPlan({heightAt,extent:500,chunkSize:500,segments:[512,256,128,64]}),RangeError);
});


test('fine terrain morph targets reproduce the next-coarser triangle surface and normals exactly',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:500,chunkSize:500,segments:[32,16,8,4],thresholds:[300,700,1200]});
 for(const chunk of plan.chunks){
  if(chunk.lod===3)continue;
  const stride=chunk.segments+1;
  for(let iz=0;iz<=chunk.segments;iz++)for(let ix=0;ix<=chunk.segments;ix++){
   const index=iz*stride+ix,x0=ix&~1,z0=iz&~1;
   const a=chunk.positions[(z0*stride+x0)*3+1];
   const b=chunk.positions[(z0*stride+Math.min(chunk.segments,x0+2))*3+1];
   const c=chunk.positions[(Math.min(chunk.segments,z0+2)*stride+x0)*3+1];
   const expected=(ix&1)&&(iz&1)?(b+c)*.5:(ix&1)?(a+b)*.5:(iz&1)?(a+c)*.5:a;
   assert.ok(Math.abs(chunk.terrainCoarseHeight[index]-expected)<1e-6,'morph target must match the parent triangle interpolation');
   const aIndex=z0*stride+x0,bIndex=z0*stride+Math.min(chunk.segments,x0+2),cIndex=Math.min(chunk.segments,z0+2)*stride+x0,dIndex=Math.min(chunk.segments,z0+2)*stride+Math.min(chunk.segments,x0+2);
   const u=(ix-x0)*.5,v=(iz-z0)*.5,wa=u+v<=1?1-u-v:0,wb=u+v<=1?u:1-v,wc=u+v<=1?v:1-u,wd=u+v<=1?0:u+v-1;
   const vector=[0,1,2].map(axis=>chunk.normals[aIndex*3+axis]*wa+chunk.normals[bIndex*3+axis]*wb+chunk.normals[cIndex*3+axis]*wc+chunk.normals[dIndex*3+axis]*wd);
   const length=Math.hypot(...vector);
   for(let axis=0;axis<3;axis++)assert.ok(Math.abs(chunk.terrainCoarseNormal[index*3+axis]-vector[axis]/length)<1e-6,'coarse normal must follow the same parent triangle interpolation');
  }
  const n=chunk.segments,edges=[
   Array.from({length:n+1},(_,i)=>i),
   Array.from({length:n+1},(_,i)=>i*stride+n),
   Array.from({length:n+1},(_,i)=>n*stride+n-i),
   Array.from({length:n+1},(_,i)=>(n-i)*stride)
  ];
  let skirt=chunk.surfaceVertexCount;
  for(const edge of edges)for(const top of edge){
   assert.ok(Math.abs(chunk.terrainCoarseHeight[skirt]-(chunk.terrainCoarseHeight[top]-chunk.skirtDepth))<1e-5,'skirt morph targets preserve skirt depth relative to their edge vertex');
   for(let axis=0;axis<3;axis++)assert.equal(chunk.terrainCoarseNormal[skirt*3+axis],chunk.terrainCoarseNormal[top*3+axis],'skirt morph normals inherit their edge normal');
   skirt++;
  }
 }
});


test('transient terrain replacement budget accounts for active geometry plus newly built replacement buffers',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const initial=plan.getStats(),cap=initial.activeGeometryBytes+initial.maxChunkGeometryBytes;
 const first=plan.updateBudgeted(1750,0,{maxBuilds:4,maxTransientGeometryBytes:cap});
 assert.ok(first.length>0);
 assert.ok(first.length<=4);
 assert.ok(plan.getStats().lastUpdate.estimatedPeakGeometryBytes<=cap,'replacement staging must stay inside active-plus-new geometry headroom');
 let guard=0;
 while(plan.getPendingCount()>0&&guard++<100){
  const changed=plan.updateBudgeted(1750,0,{maxBuilds:4,maxTransientGeometryBytes:cap});
  assert.ok(changed.length<=4);
  assert.ok(plan.getStats().lastUpdate.estimatedPeakGeometryBytes<=cap);
 }
 assert.equal(plan.getPendingCount(),0,'terrain replacements must converge under a reusable transient-memory headroom cap');
});

test('transient terrain memory pressure defers promotions without corrupting active chunks and retries when headroom returns',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:2000,chunkSize:500,segments:[32,16,8,4],thresholds:[600,1200,1800]});
 const activeBytes=plan.getStats().activeGeometryBytes;
 const blocked=plan.updateBudgeted(1750,0,{maxBuilds:2,maxTransientGeometryBytes:activeBytes});
 assert.equal(blocked.length,0);
 assert.ok(plan.getPendingCount()>0);
 assert.equal(plan.getStats().lastUpdate.transientBudgetBlocked,true);
 assert.equal(plan.getStats().lastUpdate.estimatedPeakGeometryBytes,activeBytes);
 const retry=plan.updateBudgeted(1750,0,{maxBuilds:2,maxTransientGeometryBytes:activeBytes+plan.getStats().maxChunkGeometryBytes});
 assert.ok(retry.length>0);
 assert.ok(plan.getStats().lastUpdate.estimatedPeakGeometryBytes<=activeBytes+plan.getStats().maxChunkGeometryBytes);
});

test('transient terrain memory budget rejects invalid limits',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 for(const value of [0,-1,NaN,-Infinity])assert.throws(()=>plan.updateBudgeted(0,0,{maxTransientGeometryBytes:value}),RangeError);
 assert.doesNotThrow(()=>plan.updateBudgeted(0,0,{maxTransientGeometryBytes:Infinity}));
});


test('failed scene application can roll back a staged terrain LOD and retry without losing desired detail',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:500,chunkSize:500,segments:[32,16,8,4],thresholds:[100,200,300],hysteresis:0});
 const original=plan.getCurrentLod(0),first=plan.updateBudgeted(450,0,{maxBuilds:1});
 assert.equal(first.length,1);assert.equal(first[0].previousLod,original);assert.notEqual(first[0].lod,original);
 assert.equal(plan.getCurrentLod(0),first[0].lod);
 assert.equal(plan.rollbackChanged(first),1);
 assert.equal(plan.getCurrentLod(0),original);
 assert.equal(plan.getPendingCount(),1,'desired detail remains queued after scene application failure');
 const retry=plan.updateBudgeted(450,0,{maxBuilds:1});
 assert.equal(retry.length,1);assert.equal(retry[0].previousLod,original);assert.equal(retry[0].lod,first[0].lod);
 assert.equal(plan.getCurrentLod(0),retry[0].lod);
 assert.equal(plan.rollbackChanged(first),0,'a stale rollback cannot overwrite a newer successful generation');
});
