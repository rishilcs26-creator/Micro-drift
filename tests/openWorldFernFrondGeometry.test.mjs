import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOpenWorldFernFrondGeometryData} from '../src/openWorldFernFrondGeometry.js';

test('pinnate fern geometry contains a rachis and paired leaflets',()=>{
 const geometry=createOpenWorldFernFrondGeometryData();
 assert.equal(geometry.leafletCount,16);
 assert.ok(geometry.triangleCount>60);
 assert.equal(geometry.vertexCount,geometry.positions.length/3);
 assert.ok(geometry.positions instanceof Float32Array);
 for(const value of geometry.positions)assert.ok(Number.isFinite(value));
});
test('fern geometry respects bounded dimensions and leaflet counts',()=>{
 const geometry=createOpenWorldFernFrondGeometryData({length:1.1,maxWidth:.24,leafletPairs:12,stemWidth:.01});
 assert.equal(geometry.leafletCount,24);
 let maxY=-Infinity,maxX=0;
 for(let i=0;i<geometry.positions.length;i+=3){maxY=Math.max(maxY,geometry.positions[i+1]);maxX=Math.max(maxX,Math.abs(geometry.positions[i]));}
 assert.ok(maxY<=1.1+1e-6);assert.ok(maxX<=.24+1e-6);
});
test('invalid fern geometry controls are rejected',()=>{
 for(const options of [{length:0},{maxWidth:0},{leafletPairs:2},{stemWidth:0},{leafletAngle:2}])
  assert.throws(()=>createOpenWorldFernFrondGeometryData(options),RangeError);
});
test('main scene builds one shared pinnate geometry for instanced fern fronds',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/createOpenWorldFernFrondGeometryData/);
 assert.match(source,/new THREE\.BufferGeometry\(\)/);
 assert.match(source,/setAttribute\('position',new THREE\.Float32BufferAttribute\(fernFrondData\.positions,3\)\)/);
 assert.match(source,/new THREE\.InstancedMesh\(fernGeometry,fernMaterial,cell\.items\.length\*frondCount\)/);
 assert.doesNotMatch(source,/new THREE\.ConeGeometry\(\.13,\.72,4,1\)/);
});

test('instanced fern material consumes the shared destination foliage wind field',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 const start=source.indexOf('const fernMaterial=mat(0xffffff,.99,0)');
 const end=source.indexOf('const fernPalette=',start);
 const block=source.slice(start,end);
 assert.match(block,/uFoliageTime/);
 assert.match(block,/uFoliageWind/);
 assert.match(block,/uFoliageSway/);
 assert.match(block,/uFoliageTurbulence/);
 assert.match(block,/fernHeight\*fernHeight/);
 assert.match(block,/foliageWindMaterials'\)\?\.push\(fernMaterial\)/);
 assert.match(block,/customProgramCacheKey/);
});
