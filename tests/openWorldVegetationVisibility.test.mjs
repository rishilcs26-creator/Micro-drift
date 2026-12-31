import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldVisibilityBatch,updateOpenWorldVisibilityBatches,updateOpenWorldVisibilityBatchesBudgeted} from '../src/openWorldVegetationVisibility.js';

test('visibility batches retain exact spatial cell bounds',()=>{
 const mesh={visible:true};
 const batch=createOpenWorldVisibilityBatch(mesh,{x:-2,z:3},{cellSize:500,enterDistance:1000,exitDistance:1100});
 assert.equal(batch.minX,-1000);assert.equal(batch.maxX,-500);assert.equal(batch.minZ,1500);assert.equal(batch.maxZ,2000);assert.equal(batch.visible,true);
});

test('far vegetation batches are hidden and near batches are restored',()=>{
 const near={visible:true},far={visible:true};
 const batches=[
  createOpenWorldVisibilityBatch(near,{x:0,z:0},{enterDistance:1000,exitDistance:1100}),
  createOpenWorldVisibilityBatch(far,{x:8,z:0},{enterDistance:1000,exitDistance:1100})
 ];
 assert.equal(updateOpenWorldVisibilityBatches(batches,0,0),1);
 assert.equal(near.visible,true);assert.equal(far.visible,false);
 assert.equal(updateOpenWorldVisibilityBatches(batches,3500,0),2);
 assert.equal(far.visible,true);
});

test('visibility hysteresis prevents threshold chatter',()=>{
 const mesh={visible:true};
 const batch=createOpenWorldVisibilityBatch(mesh,{x:0,z:0},{cellSize:100,enterDistance:100,exitDistance:130});
 assert.equal(updateOpenWorldVisibilityBatches([batch],240,50),1);
 assert.equal(mesh.visible,false);
 assert.equal(updateOpenWorldVisibilityBatches([batch],205,50),0);
 assert.equal(mesh.visible,false);
 assert.equal(updateOpenWorldVisibilityBatches([batch],150,50),1);
 assert.equal(mesh.visible,true);
 assert.equal(updateOpenWorldVisibilityBatches([batch],230,50),0);
 assert.equal(mesh.visible,true);
});

test('visibility updates only touch changed batches',()=>{
 const mesh={visible:false};
 const batch=createOpenWorldVisibilityBatch(mesh,{x:0,z:0},{enterDistance:500,exitDistance:600});
 assert.equal(updateOpenWorldVisibilityBatches([batch],0,0),1);
 assert.equal(updateOpenWorldVisibilityBatches([batch],0,0),0);
});

test('invalid visibility inputs are rejected',()=>{
 assert.throws(()=>createOpenWorldVisibilityBatch(null,{x:0,z:0}),TypeError);
 assert.throws(()=>createOpenWorldVisibilityBatch({visible:true},{x:0.5,z:0}),TypeError);
 assert.throws(()=>createOpenWorldVisibilityBatch({visible:true},{x:0,z:0},{enterDistance:-1}),RangeError);
 assert.throws(()=>updateOpenWorldVisibilityBatches([],NaN,0),TypeError);
});

test('dense regional grid never hides the cell containing the player',()=>{
 const batches=[];
 for(let z=-10;z<10;z++)for(let x=-10;x<10;x++){
  const mesh={visible:true};
  batches.push(createOpenWorldVisibilityBatch(mesh,{x,z},{cellSize:500,enterDistance:900,exitDistance:1000}));
 }
 for(const [x,z] of [[0,0],[249,249],[-499,-499],[4999,4999],[-4999,4999],[4999,-4999],[0,4999]]){
  updateOpenWorldVisibilityBatches(batches,x,z);
  const cx=Math.floor(x/500),cz=Math.floor(z/500);
  const current=batches.find(b=>b.minX===cx*500&&b.minZ===cz*500);
  assert.ok(current,'player cell must exist');
  assert.equal(current.mesh.visible,true);
 }
});

test('cell-edge distance keeps adjacent batches visible while their bounds remain within budget',()=>{
 const mesh={visible:true};
 const batch=createOpenWorldVisibilityBatch(mesh,{x:1,z:0},{cellSize:500,enterDistance:300,exitDistance:350});
 assert.equal(updateOpenWorldVisibilityBatches([batch],1000,250),0);
 assert.equal(mesh.visible,true);
 assert.equal(updateOpenWorldVisibilityBatches([batch],501,250),0);
 assert.equal(mesh.visible,true);
 assert.equal(updateOpenWorldVisibilityBatches([batch],1401,250),1);
 assert.equal(mesh.visible,false);
});

test('large regional visibility field updates deterministically without losing batches',()=>{
 const batches=[];
 for(let z=-50;z<50;z++)for(let x=-50;x<50;x++){
  const mesh={visible:true};
  batches.push(createOpenWorldVisibilityBatch(mesh,{x,z},{cellSize:100,enterDistance:250,exitDistance:300}));
 }
 assert.equal(batches.length,10000);
 const first=updateOpenWorldVisibilityBatches(batches,0,0);
 assert.ok(first>0);
 const states=batches.map(batch=>batch.visible);
 assert.equal(updateOpenWorldVisibilityBatches(batches,0,0),0);
 assert.deepEqual(batches.map(batch=>batch.visible),states);
 updateOpenWorldVisibilityBatches(batches,2500,-2500);
 assert.ok(batches.some(batch=>batch.visible));
 assert.ok(batches.some(batch=>!batch.visible));
});

test('visibility controller tolerates empty and sparse batch arrays',()=>{
 assert.equal(updateOpenWorldVisibilityBatches([],0,0),0);
 const batches=[null,undefined,{},createOpenWorldVisibilityBatch({visible:false},{x:0,z:0})];
 assert.equal(updateOpenWorldVisibilityBatches(batches,0,0),1);
});

test('far-density proxy replaces detailed instances beyond a hysteresis band and restores them nearby',()=>{
 const mesh={visible:true},proxyMesh={visible:false};
 const batch=createOpenWorldVisibilityBatch(mesh,{x:0,z:0},{cellSize:500,enterDistance:2000,exitDistance:2200,proxyMesh,detailDistance:600,detailExitDistance:700});
 assert.equal(mesh.visible,true);assert.equal(proxyMesh.visible,false);
 assert.equal(updateOpenWorldVisibilityBatches([batch],1250,250),1);
 assert.equal(mesh.visible,false);assert.equal(proxyMesh.visible,true);
 assert.equal(updateOpenWorldVisibilityBatches([batch],1150,250),0,'keep far proxy inside the detail hysteresis band');
 assert.equal(updateOpenWorldVisibilityBatches([batch],500,250),1);
 assert.equal(mesh.visible,true);assert.equal(proxyMesh.visible,false);
 assert.equal(updateOpenWorldVisibilityBatches([batch],3000,250),1);
 assert.equal(mesh.visible,false);assert.equal(proxyMesh.visible,false,'hide both representations beyond the cell visibility budget');
 assert.equal(updateOpenWorldVisibilityBatches([batch],2100,250),1);
 assert.equal(mesh.visible,false);assert.equal(proxyMesh.visible,true,'restore far proxy before full detail when re-entering the cell');
});

test('far-density proxy configuration rejects invalid mesh and distance inputs',()=>{
 const mesh={visible:true};
 assert.throws(()=>createOpenWorldVisibilityBatch(mesh,{x:0,z:0},{proxyMesh:mesh}),TypeError);
 assert.throws(()=>createOpenWorldVisibilityBatch(mesh,{x:0,z:0},{proxyMesh:{},detailDistance:-1}),RangeError);
 assert.throws(()=>createOpenWorldVisibilityBatch(mesh,{x:0,z:0},{proxyMesh:{},detailExitDistance:100}),RangeError);
});


test('budgeted visibility updates never process more than the configured frame budget',()=>{
 const batches=Array.from({length:1000},(_,i)=>createOpenWorldVisibilityBatch({visible:true},{x:i%40,z:Math.floor(i/40)},{cellSize:100,enterDistance:250,exitDistance:300}));
 const first=updateOpenWorldVisibilityBatchesBudgeted(batches,0,0,{maxUpdates:64,cursor:0});
 assert.equal(first.processed,64);
 assert.ok(first.changed<=64);
 assert.equal(first.nextCursor,64);
 const second=updateOpenWorldVisibilityBatchesBudgeted(batches,0,0,{maxUpdates:64,cursor:first.nextCursor});
 assert.equal(second.processed,64);
 assert.equal(second.nextCursor,128);
});

test('budgeted visibility cursor wraps without skipping or repeating a complete sweep',()=>{
 const batches=Array.from({length:10},(_,i)=>createOpenWorldVisibilityBatch({visible:true},{x:i,z:0},{cellSize:100,enterDistance:500,exitDistance:600}));
 const visited=[];
 let cursor=0;
 for(let i=0;i<4;i++){
  const result=updateOpenWorldVisibilityBatchesBudgeted(batches,0,0,{maxUpdates:3,cursor});
  for(let n=0;n<result.processed;n++)visited.push((cursor+n)%batches.length);
  cursor=result.nextCursor;
 }
 assert.deepEqual(visited,[0,1,2,3,4,5,6,7,8,9,0,1]);
 assert.equal(cursor,2);
});

test('budgeted visibility uses the latest player position for every slice',()=>{
 const near={visible:false},far={visible:true};
 const batches=[
  createOpenWorldVisibilityBatch(near,{x:0,z:0},{cellSize:100,enterDistance:100,exitDistance:120}),
  createOpenWorldVisibilityBatch(far,{x:10,z:0},{cellSize:100,enterDistance:100,exitDistance:120})
 ];
 const first=updateOpenWorldVisibilityBatchesBudgeted(batches,0,0,{maxUpdates:1,cursor:0});
 assert.equal(near.visible,true);
 const second=updateOpenWorldVisibilityBatchesBudgeted(batches,2000,0,{maxUpdates:1,cursor:first.nextCursor});
 assert.equal(far.visible,false);
});

test('budgeted visibility validates its frame budget and cursor',()=>{
 assert.throws(()=>updateOpenWorldVisibilityBatchesBudgeted([],0,0,{maxUpdates:0}),RangeError);
 assert.throws(()=>updateOpenWorldVisibilityBatchesBudgeted([],0,0,{maxUpdates:1.5}),RangeError);
 assert.throws(()=>updateOpenWorldVisibilityBatchesBudgeted([],0,0,{cursor:0.5}),TypeError);
 assert.deepEqual(updateOpenWorldVisibilityBatchesBudgeted([],0,0),{changed:0,processed:0,nextCursor:0});
});

test('far-density proxy is hidden immediately when a batch is created',()=>{
 const mesh={visible:true},proxyMesh={visible:true};
 const batch=createOpenWorldVisibilityBatch(mesh,{x:0,z:0},{proxyMesh});
 assert.equal(batch.detailVisible,true);
 assert.equal(batch.visible,true);
 assert.equal(mesh.visible,true,'the detailed representation remains active initially');
 assert.equal(proxyMesh.visible,false,'the far proxy must not flash over the detailed mesh before the first visibility sweep');
});
