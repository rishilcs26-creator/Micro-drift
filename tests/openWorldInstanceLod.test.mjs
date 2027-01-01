import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldInstanceLodPlan} from '../src/openWorldInstanceLod.js';

test('far density LOD selects deterministic evenly distributed representatives',()=>{
 const a=createOpenWorldInstanceLodPlan(100,{ratio:.25,minInstances:8});
 assert.deepEqual(a,createOpenWorldInstanceLodPlan(100,{ratio:.25,minInstances:8}));
 assert.equal(a.length,25);
 assert.equal(a[0],0);
 assert.equal(a.at(-1),99);
 assert.ok(a.every((index,i)=>Number.isInteger(index)&&index>=0&&index<100&&(!i||index>a[i-1])));
 const gaps=a.slice(1).map((index,i)=>index-a[i]);
 assert.ok(Math.max(...gaps)-Math.min(...gaps)<=1,'representatives should cover the full cell evenly');
});

test('far density LOD preserves sparse cells and enforces a minimum useful representation',()=>{
 assert.deepEqual(createOpenWorldInstanceLodPlan(0),[]);
 assert.deepEqual(createOpenWorldInstanceLodPlan(1),[0]);
 assert.deepEqual(createOpenWorldInstanceLodPlan(7),[0,1,2,3,4,5,6]);
 assert.equal(createOpenWorldInstanceLodPlan(20,{ratio:.1,minInstances:8}).length,8);
 assert.deepEqual(createOpenWorldInstanceLodPlan(20,{ratio:.1,minInstances:8})[0],0);
 assert.equal(createOpenWorldInstanceLodPlan(20,{ratio:.1,minInstances:8}).at(-1),19);
});

test('far density LOD rejects invalid counts and sampling profiles',()=>{
 for(const count of [-1,1.5,NaN,Infinity])assert.throws(()=>createOpenWorldInstanceLodPlan(count),RangeError);
 for(const ratio of [0,1,-.1,NaN,Infinity])assert.throws(()=>createOpenWorldInstanceLodPlan(20,{ratio}),RangeError);
 for(const minInstances of [0,-1,1.5,NaN])assert.throws(()=>createOpenWorldInstanceLodPlan(20,{minInstances}),RangeError);
});

test('main builds bounded far-density proxies from the original instanced batch and keeps culling bounds current',async()=>{
 const {readFile}=await import('node:fs/promises');
 const main=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/createOpenWorldInstanceLodPlan\(mesh\.count/);
 assert.match(main,/new THREE\\.InstancedMesh\\(proxyGeometry\\|\\|mesh\\.geometry,mesh\\.material,indices\\.length\\)/);
 assert.match(main,/mesh\.getMatrixAt\(sourceIndex,matrix\);proxyMesh\.setMatrixAt\(index,matrix\)/);
 assert.match(main,/mesh\.getColorAt\(sourceIndex,color\);proxyMesh\.setColorAt\(index,color\)/);
 assert.match(main,/proxyMesh\.computeBoundingSphere\(\)/);
 assert.match(main,/proxyMesh\.castShadow=false;proxyMesh\.receiveShadow=false/);
 assert.match(main,/createOpenWorldVisibilityBatch\(mesh,cell,\{cellSize,enterDistance,exitDistance,proxyMesh,detailDistance,detailExitDistance\}\)/);
});
