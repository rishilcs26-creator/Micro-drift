import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createOrganicTreeCanopyGeometryData,createOrganicShrubGeometryData} from '../src/organicTreeCanopies.js';
import {createGrassTuftGeometryData} from '../src/grassTuftGeometry.js';

test('mountain conifer, broadleaf and alpine scrub use organic shared geometry',()=>{
 const conifer=createOrganicTreeCanopyGeometryData(1);
 const broadleaf=createOrganicTreeCanopyGeometryData(0);
 const scrub=createOrganicShrubGeometryData();
 for(const geometry of [conifer,broadleaf,scrub]){
  assert.ok(geometry.positions.length>0);
  assert.ok(geometry.indices.length>0);
  assert.ok(geometry.positions.every(Number.isFinite));
  assert.ok(geometry.indices.every(index=>index>=0&&index<geometry.positions.length/3));
 }
});

test('mountain meadow uses segmented multi-blade grass with a smaller mobile profile',()=>{
 const pc=createGrassTuftGeometryData({bladeCount:7,segments:3,seed:3309});
 const mobile=createGrassTuftGeometryData({bladeCount:4,segments:3,seed:3309});
 assert.equal(pc.bladeCount,7);
 assert.equal(pc.triangleCount,42);
 assert.equal(mobile.bladeCount,4);
 assert.equal(mobile.triangleCount,24);
});

test('mountain ecology replaces primitive tree crowns, scrub and meadow grass',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('createOrganicTreeCanopyGeometryData(1)'));
 assert.ok(main.includes('createOrganicTreeCanopyGeometryData(0)'));
 assert.ok(main.includes('createOrganicShrubGeometryData()'));
 assert.ok(main.includes('createGrassTuftGeometryData({bladeCount:pcGraphicsDevice?7:4'));
 assert.ok(main.includes('new THREE.InstancedMesh(mountainConiferGeometry'));
 assert.ok(main.includes('new THREE.InstancedMesh(mountainBroadleafGeometry'));
 assert.ok(main.includes('new THREE.InstancedMesh(mountainShrubGeometry'));
 assert.ok(main.includes('new THREE.InstancedMesh(meadowGrassGeometry'));
 assert.doesNotMatch(main,/new THREE\.ConeGeometry\(2\.9,9\.2,6\)/);
 assert.doesNotMatch(main,/new THREE\.IcosahedronGeometry\(1,1\),mat\(0x4d6845/);
 assert.doesNotMatch(main,/new THREE\.IcosahedronGeometry\(1,1\),mat\(0x69734a/);
 assert.doesNotMatch(main,/new THREE\.ConeGeometry\(\.16,\.78,3\)/);
 assert.ok(main.includes('mountainGrassWave'));
});
