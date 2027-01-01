import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegionalTerrainLodPlan} from '../src/openWorldTerrainLod.js';
import {snapshotOpenWorldTerrainRuntime} from '../src/openWorldTerrainRuntimeTelemetry.js';

const heightAt=(x,z)=>Math.sin(x*.001)*5+Math.cos(z*.001)*7;
function geometryForLod(plan,id){const n=plan.segments[plan.getCurrentLod(id)];const vertices=((n+1)*(n+1)+4*(n+1))*3;return {attributes:{position:{array:new Float32Array(vertices)},normal:{array:new Float32Array(vertices)},terrainCoarseNormal:{array:new Float32Array(vertices)},terrainCoarseHeight:{array:new Float32Array(vertices/3)}},index:{array:new Uint32Array(n*n*6+4*n*6)}};}
function sceneMeshes(plan){return new Map(plan.chunks.map(chunk=>[chunk.id,{geometry:geometryForLod(plan,chunk.id)}]));}

test('runtime terrain telemetry returns null before an open-world terrain plan exists',()=>{
 assert.equal(snapshotOpenWorldTerrainRuntime(),null);
 assert.equal(snapshotOpenWorldTerrainRuntime({plan:null,meshes:new Map(),mapId:'north'}),null);
});

test('runtime terrain telemetry verifies active LOD topology and actual buffer bytes',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 const meshes=sceneMeshes(plan),snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'north'});
 assert.equal(snapshot.mapId,'north');assert.equal(snapshot.chunkCount,16);assert.equal(snapshot.sceneMeshCount,16);
 assert.equal(snapshot.sceneMeshCountMatchesPlan,true);assert.equal(snapshot.sceneMeshTopologyMatchesPlan,true);
 assert.equal(snapshot.missingChunkMeshCount,0);assert.equal(snapshot.unknownChunkMeshCount,0);assert.equal(snapshot.mismatchedChunkGeometryCount,0);
 assert.equal(snapshot.pendingChunks,0);assert.equal(snapshot.activeGeometryBytes,snapshot.desiredGeometryBytes);
 assert.equal(snapshot.actualPositionBufferBytes,[...meshes].reduce((sum,[id,mesh])=>sum+mesh.geometry.attributes.position.array.byteLength,0));
 assert.equal(snapshot.actualNormalBufferBytes,[...meshes].reduce((sum,[id,mesh])=>sum+mesh.geometry.attributes.normal.array.byteLength,0));
 assert.equal(snapshot.actualCoarseHeightBufferBytes,[...meshes].reduce((sum,[id,mesh])=>sum+mesh.geometry.attributes.terrainCoarseHeight.array.byteLength,0));
 assert.equal(snapshot.actualCoarseNormalBufferBytes,[...meshes].reduce((sum,[id,mesh])=>sum+mesh.geometry.attributes.terrainCoarseNormal.array.byteLength,0));
 assert.equal(snapshot.actualIndexBufferBytes,[...meshes].reduce((sum,[id,mesh])=>sum+mesh.geometry.index.array.byteLength,0));
 assert.equal(snapshot.geometryStructureValid,true);assert.equal(snapshot.expectedAdjacentChunkPairs,24);assert.equal(snapshot.adjacencyCoverageValid,true);assert.equal(snapshot.activeLodContinuityValid,true);assert.equal(snapshot.desiredLodContinuityValid,true);assert.ok(Object.isFrozen(snapshot));
 const rebuilt=plan.updateBudgeted(900,0,{maxBuilds:1});
 for(const chunk of rebuilt)meshes.get(chunk.id).geometry=geometryForLod(plan,chunk.id);
 const pending=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'north'});
 assert.equal(pending.pendingChunks,plan.getPendingCount());assert.equal(pending.sceneMeshTopologyMatchesPlan,true);
});

test('runtime terrain telemetry detects stale LOD geometry after planner rebuild',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 plan.updateBudgeted(900,0,{maxBuilds:1});
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'north'});
 assert.equal(snapshot.mismatchedChunkGeometryCount,1);assert.equal(snapshot.sceneMeshTopologyMatchesPlan,false);assert.equal(snapshot.geometryStructureValid,false);
});

test('runtime terrain telemetry flags missing and unknown scene chunk meshes',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 meshes.delete(0);meshes.set('unexpected',{geometry:{attributes:{},index:null}});
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'south'});
 assert.equal(snapshot.sceneMeshCount,16);assert.equal(snapshot.sceneMeshCountMatchesPlan,true);
 assert.equal(snapshot.missingChunkMeshCount,0);assert.equal(snapshot.unknownChunkMeshCount,1);
 assert.equal(snapshot.missingPositionAttributeCount,1);assert.equal(snapshot.missingNormalAttributeCount,1);assert.equal(snapshot.missingIndexBufferCount,1);
 assert.equal(snapshot.sceneMeshTopologyMatchesPlan,false);assert.equal(snapshot.geometryStructureValid,false);
});


test('runtime telemetry marks active and desired LOD adjacency discontinuities as unhealthy',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500,segments:[32,16,8,4],thresholds:[350,500,650]});
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes:sceneMeshes(plan),mapId:'canyon'});
 assert.equal(snapshot.expectedAdjacentChunkPairs,24);
 assert.equal(snapshot.adjacencyCoverageValid,true);
 assert.equal(snapshot.activeLodContinuityValid,false);
 assert.equal(snapshot.desiredLodContinuityValid,false);
 assert.ok(snapshot.activeLodDiscontinuityCount>0);
});


test('runtime terrain telemetry exposes the active per-tick geometry build budget',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 const budget={maxBuilds:2,maxBuildBytes:96*1024};
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'north',buildBudget:budget});
 assert.deepEqual(snapshot.buildBudget,budget);
 assert.ok(Object.isFrozen(snapshot.buildBudget));
 assert.equal(snapshot.buildBudget.maxBuilds,2);
 assert.equal(snapshot.buildBudget.maxBuildBytes,98304);
 assert.equal(snapshotOpenWorldTerrainRuntime({plan,meshes}).buildBudget,null);
});


test('runtime terrain telemetry rejects non-finite position values and out-of-range indices',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 const first=meshes.get(0).geometry;
 first.attributes.position.array[4]=Number.NaN;
 first.index.array[0]=first.attributes.position.array.length/3+7;
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'integrity'});
 assert.equal(snapshot.nonFinitePositionValueCount,1);
 assert.equal(snapshot.outOfRangeIndexCount,1);
 assert.equal(snapshot.invalidIndexValueCount,0);
 assert.equal(snapshot.geometryStructureValid,false);
});

test('runtime terrain telemetry rejects negative and fractional index entries',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 const geometry=meshes.get(0).geometry;
 geometry.index.array=new Float32Array(geometry.index.array);
 const indices=geometry.index.array;
 indices[0]=-1;
 indices[1]=1.5;
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'integrity'});
 assert.equal(snapshot.invalidIndexValueCount,2);
 assert.equal(snapshot.unsupportedIndexArrayTypeCount,1);
 assert.equal(snapshot.outOfRangeIndexCount,0);
 assert.equal(snapshot.geometryStructureValid,false);
});


test('runtime terrain telemetry rejects unsupported position and index typed-array classes',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 const geometry=meshes.get(0).geometry;
 geometry.attributes.position.array=new Float64Array(geometry.attributes.position.array);
 geometry.index.array=new Float32Array(geometry.index.array);
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'typed-array-integrity'});
 assert.equal(snapshot.unsupportedPositionArrayTypeCount,1);
 assert.equal(snapshot.unsupportedIndexArrayTypeCount,1);
 assert.equal(snapshot.geometryStructureValid,false);
});


test('runtime terrain telemetry reconciles actual scene buffer bytes against planner residency accounting',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 const valid=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'buffer-accounting'});
 assert.equal(valid.actualGeometryBufferBytes,valid.activeGeometryBytes);
 assert.equal(valid.geometryBufferAccountingDeltaBytes,0);
 assert.equal(valid.geometryBufferAccountingMatchesPlan,true);
 assert.equal(valid.geometryStructureValid,true);
 const first=meshes.get(0).geometry;
 first.attributes.position.array=new Float32Array(first.attributes.position.array.length+3);
 const drift=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'buffer-accounting'});
 assert.equal(drift.geometryBufferAccountingDeltaBytes,12);
 assert.equal(drift.geometryBufferAccountingMatchesPlan,false);
 assert.equal(drift.geometryStructureValid,false);
});
test('runtime terrain telemetry reports negative accounting drift when a scene buffer is undersized',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500}),meshes=sceneMeshes(plan);
 const geometry=meshes.get(0).geometry;
 geometry.index.array=new Uint32Array(geometry.index.array.length-3);
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'buffer-accounting'});
 assert.equal(snapshot.geometryBufferAccountingDeltaBytes,-12);
 assert.equal(snapshot.geometryBufferAccountingMatchesPlan,false);
 assert.equal(snapshot.geometryStructureValid,false);
});
