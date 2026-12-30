import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldVisibilityBatch,updateOpenWorldVisibilityBatches} from '../src/openWorldVegetationVisibility.js';

test('visibility batches anchor to the centre of their spatial cell',()=>{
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
 assert.equal(updateOpenWorldVisibilityBatches(batches,3500,0),1);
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
