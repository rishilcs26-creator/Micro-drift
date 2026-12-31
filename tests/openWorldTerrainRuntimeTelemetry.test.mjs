import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegionalTerrainLodPlan} from '../src/openWorldTerrainLod.js';
import {snapshotOpenWorldTerrainRuntime} from '../src/openWorldTerrainRuntimeTelemetry.js';

const heightAt=(x,z)=>Math.sin(x*.001)*5+Math.cos(z*.001)*7;

test('runtime terrain telemetry returns null before an open-world terrain plan exists',()=>{
 assert.equal(snapshotOpenWorldTerrainRuntime(),null);
 assert.equal(snapshotOpenWorldTerrainRuntime({plan:null,meshes:new Map(),mapId:'north'}),null);
});

test('runtime terrain telemetry exposes immutable planner budgets and scene mesh parity',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 const meshes=new Map(plan.chunks.map(chunk=>[chunk.id,{}]));
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'north'});
 assert.equal(snapshot.mapId,'north');
 assert.equal(snapshot.chunkCount,16);
 assert.equal(snapshot.sceneMeshCount,16);
 assert.equal(snapshot.sceneMeshCountMatchesPlan,true);
 assert.equal(snapshot.pendingChunks,0);
 assert.equal(snapshot.activeGeometryBytes,snapshot.desiredGeometryBytes);
 assert.ok(Object.isFrozen(snapshot));
 plan.updateBudgeted(900,0,{maxBuilds:1});
 const pending=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'north'});
 assert.equal(pending.pendingChunks,plan.getPendingCount());
 assert.equal(pending.sceneMeshCountMatchesPlan,true);
});

test('runtime terrain telemetry flags missing or excess scene chunk meshes',()=>{
 const plan=createRegionalTerrainLodPlan({heightAt,extent:1000,chunkSize:500});
 assert.equal(snapshotOpenWorldTerrainRuntime({plan,meshes:new Map(),mapId:'south'}).sceneMeshCountMatchesPlan,false);
 const meshes=new Map(plan.chunks.map(chunk=>[chunk.id,{}]));
 meshes.set('unexpected',{});
 const snapshot=snapshotOpenWorldTerrainRuntime({plan,meshes,mapId:'south'});
 assert.equal(snapshot.sceneMeshCount,17);
 assert.equal(snapshot.sceneMeshCountMatchesPlan,false);
});
