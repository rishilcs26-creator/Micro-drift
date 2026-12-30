import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');

test('roadside grass is partitioned into a bounded set of spatial instanced batches',()=>{
 assert.match(source,/partitionOpenWorldGroundCover\(grassPlan\.grass,\{extent:4300,chunkSize:2000,maxChunks:25\}\)/);
 assert.match(source,/grassChunks\.chunks\.forEach\(chunk=>/);
 assert.match(source,/new THREE\.InstancedMesh\(grassGeometry,grassMaterial,chunk\.count\*grassBladeCount\)/);
 assert.match(source,/addOpenWorldVegetationBatch\(grassMesh,\{x:0,z:0\},\{cellSize:2000,centerX:chunk\.centerX,centerZ:chunk\.centerZ/);
});

test('ground cover batches retain far-density LOD and world-space visibility bounds',()=>{
 assert.match(source,/function addOpenWorldVegetationBatch\(mesh,cell,\{cellSize=500,centerX=null,centerZ=null/);
 assert.match(source,/createOpenWorldVisibilityBatch\(mesh,cell,\{cellSize,centerX,centerZ/);
 assert.match(source,/sampleOpenWorldGroundHeight\(x,z\)/);
});
