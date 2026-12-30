import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGrassTuftGeometryData} from '../src/grassTuftGeometry.js';

test('PC grass clump is made from eight tapered segmented blade ribbons',()=>{
 const data=createGrassTuftGeometryData({bladeCount:8,segments:3,seed:7});
 assert.equal(data.bladeCount,8);
 assert.equal(data.segments,3);
 assert.equal(data.vertexCount,96);
 assert.equal(data.triangleCount,48);
 assert.equal(data.indices.length,144);
 assert.ok(data.positions.every(Number.isFinite));
 assert.ok(data.indices.every(index=>index>=0&&index<data.vertexCount));
});

test('grass clump geometry is deterministic for a given seed and varies across seeds',()=>{
 const first=createGrassTuftGeometryData({bladeCount:8,segments:3,seed:17});
 const repeated=createGrassTuftGeometryData({bladeCount:8,segments:3,seed:17});
 const other=createGrassTuftGeometryData({bladeCount:8,segments:3,seed:18});
 assert.deepEqual(first,repeated);
 assert.notDeepEqual(first.positions,other.positions);
});

test('mobile grass profile can use fewer blades without changing the geometry contract',()=>{
 const data=createGrassTuftGeometryData({bladeCount:4,segments:3,seed:2});
 assert.equal(data.vertexCount,48);
 assert.equal(data.triangleCount,24);
});

test('grass geometry rejects unbounded blade and segment settings',()=>{
 assert.throws(()=>createGrassTuftGeometryData({bladeCount:2}),RangeError);
 assert.throws(()=>createGrassTuftGeometryData({bladeCount:13}),RangeError);
 assert.throws(()=>createGrassTuftGeometryData({segments:1}),RangeError);
 assert.throws(()=>createGrassTuftGeometryData({segments:6}),RangeError);
 assert.throws(()=>createGrassTuftGeometryData({seed:1.5}),TypeError);
});

test('open-world grass uses one instanced mesh per tuft with PC/mobile budgets',()=>{
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.ok(main.includes('maxCount:pcGraphicsDevice?1400:480'));
 assert.ok(main.includes('bladeCount:pcGraphicsDevice?8:4'));
 assert.ok(main.includes('new THREE.InstancedMesh(grassGeometry,grassMaterial,grassPlan.grass.length)'));
 assert.ok(main.includes('grassMaterial.side=THREE.DoubleSide'));
 assert.doesNotMatch(main,/new THREE\.ConeGeometry\(\.105,\.72,3,1\)/);
});
