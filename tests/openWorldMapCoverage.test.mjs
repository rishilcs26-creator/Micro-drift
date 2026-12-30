import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
test('regional map terrain and roadside ecology cover the expanded road network',()=>{
 assert.match(source,/extent:1240,segments:144,[^\n]*maxRelief:17/);
 assert.match(source,/treeCount:600,extent:1180/);
 assert.match(source,/maxCount:1600,extent:1160/);
 assert.match(source,/maxCount:240,minSpacing:9\.5/);
 assert.match(source,/maxCount:320,extent:1180/);
});
test('regional environment remains instanced rather than creating one mesh per plant',()=>{
 assert.match(source,/new THREE\.InstancedMesh\(new THREE\.CylinderGeometry\(\.32,\.52,5\.2,5\),trunkMaterial,landscape\.treeCount\)/);
 assert.match(source,/new THREE\.InstancedMesh\(new THREE\.ConeGeometry\(\.105,\.72,3,1\),grassMaterial/);
 assert.match(source,/new THREE\.InstancedMesh\(new THREE\.IcosahedronGeometry\(1,1\),shrubMaterial/);
});
