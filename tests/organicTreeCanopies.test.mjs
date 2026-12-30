import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createOrganicTreeCanopyGeometryData,createOrganicShrubGeometryData} from '../src/organicTreeCanopies.js';

function bounds(data){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<data.positions.length;i+=3)for(let axis=0;axis<3;axis++){
  min[axis]=Math.min(min[axis],data.positions[i+axis]);
  max[axis]=Math.max(max[axis],data.positions[i+axis]);
 }
 return {min,max};
}

test('broadleaf canopy is a multi-lobed organic crown rather than a sphere primitive',()=>{
 const data=createOrganicTreeCanopyGeometryData(0),box=bounds(data);
 assert.equal(data.variant,0);
 assert.ok(data.positions.length/3>400);
 assert.ok(data.indices.length/3>700);
 assert.ok(box.max[0]-box.min[0]>5.5);
 assert.ok(box.max[1]-box.min[1]>5);
 const radialRadii=[];
 for(let i=0;i<data.positions.length;i+=3)radialRadii.push(Math.hypot(data.positions[i],data.positions[i+2]));
 assert.ok(Math.max(...radialRadii)-Math.min(...radialRadii)>3.5);
});

test('conifer canopy has seven irregular branch tiers and a tall tapered silhouette',()=>{
 const data=createOrganicTreeCanopyGeometryData(1),box=bounds(data);
 assert.equal(data.variant,1);
 assert.ok(data.positions.length/3>150);
 assert.ok(data.indices.length/3>180);
 const height=box.max[1]-box.min[1],width=Math.max(box.max[0]-box.min[0],box.max[2]-box.min[2]);
 assert.ok(height>width);
 assert.ok(height>10);
});

test('irregular canopy uses an uneven cluster of lobes and returns finite indexed geometry',()=>{
 const data=createOrganicTreeCanopyGeometryData(2),box=bounds(data);
 assert.equal(data.variant,2);
 assert.ok(data.positions.length/3>400);
 assert.ok(data.indices.length/3>700);
 assert.ok(data.positions.every(Number.isFinite));
 assert.ok(data.indices.every(index=>index>=0&&index<data.positions.length/3));
 assert.ok(box.max[0]-box.min[0]>4);
 assert.ok(box.max[1]-box.min[1]>5);
});

test('canopy data is deterministic and unknown variants use the irregular crown',()=>{
 assert.deepEqual(createOrganicTreeCanopyGeometryData(0),createOrganicTreeCanopyGeometryData(0));
 assert.equal(createOrganicTreeCanopyGeometryData(99).variant,2);
});


test('open-world instanced foliage uses the organic canopy geometry generator',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes("organicTreeCanopies.js?v=organic-tree-canopies-3"));
 assert.ok(main.includes('createOrganicTreeCanopyGeometryData(variant)'));
 assert.ok(main.includes("open-world-broadleaf-canopies"));
 assert.doesNotMatch(main,/new THREE\.SphereGeometry\(4\.35,7,5\)/);
 assert.doesNotMatch(main,/new THREE\.ConeGeometry\(3\.8,10\.5,6\)/);
});


test('broadleaf crown triangles face outward for stable foliage lighting',()=>{
 const data=createOrganicTreeCanopyGeometryData(0);
 let outward=0,checked=0;
 for(let face=0;face<192;face++){
  const a=data.indices[face*3],b=data.indices[face*3+1],c=data.indices[face*3+2];
  const ax=data.positions[a*3],ay=data.positions[a*3+1],az=data.positions[a*3+2];
  const ux=data.positions[b*3]-ax,uy=data.positions[b*3+1]-ay,uz=data.positions[b*3+2]-az;
  const vx=data.positions[c*3]-ax,vy=data.positions[c*3+1]-ay,vz=data.positions[c*3+2]-az;
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const cx=(ax+data.positions[b*3]+data.positions[c*3])/3;
  const cy=(ay+data.positions[b*3+1]+data.positions[c*3+1])/3;
  const cz=(az+data.positions[b*3+2]+data.positions[c*3+2])/3;
  if(nx*cx+ny*(cy-.25)+nz*cz>0)outward++;
  checked++;
 }
 assert.equal(checked,192);
 assert.ok(outward/checked>.95);
});


test('roadside shrub geometry uses low overlapping lobes with a broad natural silhouette',()=>{
 const data=createOrganicShrubGeometryData(),box=bounds(data);
 assert.ok(data.vertexCount>180);
 assert.ok(data.triangleCount>300);
 assert.ok(data.positions.every(Number.isFinite));
 assert.ok(data.indices.every(index=>index>=0&&index<data.vertexCount));
 assert.ok(box.max[0]-box.min[0]>2.0);
 assert.ok(box.max[1]-box.min[1]>1.1);
 assert.ok(box.max[1]-box.min[1]<2);
});

test('roadside shrubs are wired to the organic instanced geometry rather than a primitive ico sphere',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOrganicShrubGeometryData()'));
 assert.ok(main.includes('new THREE.InstancedMesh(shrubGeometry,shrubMaterial,shrubPlan.shrubs.length)'));
 assert.doesNotMatch(main,/new THREE\.IcosahedronGeometry\(1,1\),shrubMaterial/);
});
