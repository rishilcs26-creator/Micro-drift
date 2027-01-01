import test from 'node:test';
import assert from 'node:assert/strict';
import {MAPS} from '../src/maps.js';
import {createRegionalTerrainLodPlan} from '../src/openWorldTerrainLod.js';
import {snapshotOpenWorldTerrainRuntime} from '../src/openWorldTerrainRuntimeTelemetry.js';

const destinationIds=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
function makeMesh(chunk){return {geometry:{attributes:{position:{array:chunk.positions},normal:{array:chunk.normals},terrainCoarseNormal:{array:chunk.terrainCoarseNormal},terrainCoarseHeight:{array:chunk.terrainCoarseHeight}},index:{array:chunk.indices}}};}

test('all eleven destinations sustain bounded terrain LOD traversal and converge with scene parity',()=>{
 assert.deepEqual(Object.keys(MAPS),destinationIds);
 for(const [mapIndex,id] of destinationIds.entries()){
  const map=MAPS[id];
  const heightAt=(x,z)=>Math.sin((x+mapIndex*137)*.0011)*8+Math.cos((z-mapIndex*83)*.0013)*11+Math.sin((x+z)*.0007)*3;
  const plan=createRegionalTerrainLodPlan({heightAt,extent:5000,chunkSize:1000,segments:[32,16,8,4],thresholds:[1250,2750,4250]});
  const meshes=new Map(plan.chunks.map(chunk=>[chunk.id,makeMesh(chunk)]));
  assert.equal(plan.chunks.length,100, id+' initial regional chunk coverage');
  let builds=0;
  for(const [x,z] of map.route){
   const changed=plan.updateBudgeted(x,z,{maxBuilds:2});
   assert.ok(changed.length<=2,id+' per-tick geometry build budget');
   builds+=changed.length;
   for(const chunk of changed)meshes.get(chunk.id).geometry=makeMesh(chunk).geometry;
   const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:id});
   assert.equal(snapshot.sceneMeshTopologyMatchesPlan,true,id+' live scene topology parity');
   assert.equal(snapshot.geometryStructureValid,true,id+' valid geometry buffers');
   assert.ok(snapshot.pendingChunks>=0&&snapshot.pendingChunks<=100,id+' pending queue bounds');
  }
  let guard=0;
  while(plan.getPendingCount()>0&&guard++<100){
   const changed=plan.updateBudgeted(map.route.at(-1)[0],map.route.at(-1)[1],{maxBuilds:2});
   assert.ok(changed.length<=2,id+' convergence build budget');
   builds+=changed.length;
   for(const chunk of changed)meshes.get(chunk.id).geometry=makeMesh(chunk).geometry;
   const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:id});
   assert.equal(snapshot.sceneMeshTopologyMatchesPlan,true,id+' convergence scene topology parity');
  }
  assert.equal(plan.getPendingCount(),0,id+' terrain LOD queue convergence');
  const final=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:id});
  assert.equal(final.chunkCount,100,id+' complete map chunk coverage');
  assert.equal(final.sceneMeshCount,100,id+' complete scene registration');
  assert.equal(final.geometryStructureValid,true,id+' final geometry integrity');
  assert.equal(final.activeGeometryBytes,final.desiredGeometryBytes,id+' settled planner memory budget');
  assert.ok(builds>0,id+' route traversal exercised terrain LOD transitions');
 }
});


test('all eleven destinations respect the live 1664 KiB terrain geometry budget through route convergence',()=>{
 assert.deepEqual(Object.keys(MAPS),destinationIds);
 const buildBudget={maxBuilds:2,maxBuildBytes:1664*1024};
 for(const [mapIndex,id] of destinationIds.entries()){
  const map=MAPS[id];
  const heightAt=(x,z)=>Math.sin((x+mapIndex*137)*.0011)*8+Math.cos((z-mapIndex*83)*.0013)*11+Math.sin((x+z)*.0007)*3;
  const plan=createRegionalTerrainLodPlan({heightAt,extent:5000,chunkSize:1000,segments:[128,64,32,16],thresholds:[1450,2950,4350]});
  const meshes=new Map(plan.chunks.map(chunk=>[chunk.id,makeMesh(chunk)]));
  let totalBuilds=0,totalBytes=0;
  const applyBatch=(changed)=>{
   const bytes=changed.reduce((sum,chunk)=>sum+chunk.positions.byteLength*2+chunk.terrainCoarseNormal.byteLength+chunk.terrainCoarseHeight.byteLength+chunk.indices.byteLength,0);
   assert.ok(changed.length<=buildBudget.maxBuilds,id+' live per-step chunk count cap');
   assert.ok(bytes<=buildBudget.maxBuildBytes,id+' live per-step geometry byte cap');
   totalBuilds+=changed.length;totalBytes+=bytes;
   for(const chunk of changed)meshes.get(chunk.id).geometry=makeMesh(chunk).geometry;
   const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:id,buildBudget});
   assert.deepEqual(snapshot.buildBudget,buildBudget,id+' runtime budget telemetry');
   assert.equal(snapshot.sceneMeshTopologyMatchesPlan,true,id+' scene topology after budgeted batch');
   assert.equal(snapshot.geometryStructureValid,true,id+' geometry integrity after budgeted batch');
  };
  for(const [x,z] of map.route)applyBatch(plan.updateBudgeted(x,z,buildBudget));
  let guard=0;
  const [lastX,lastZ]=map.route.at(-1);
  while(plan.getPendingCount()>0&&guard++<100)applyBatch(plan.updateBudgeted(lastX,lastZ,buildBudget));
  assert.equal(plan.getPendingCount(),0,id+' byte-budgeted route queue convergence');
  assert.ok(totalBuilds>0,id+' route must exercise terrain transitions');
  assert.ok(totalBytes>0,id+' terrain geometry bytes must be accounted');
  assert.equal(snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:id,buildBudget}).geometryStructureValid,true);
 }
});
