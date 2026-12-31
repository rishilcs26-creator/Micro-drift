import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {IMPORTED_MAPS,buildOpenWorldGeometry} from '../src/maps.js';
import {heightData as bigSur} from '../src/importedHeightfields/bigsur.js';
import {heightData as waikiki01} from '../src/importedHeightfields/waikiki01.js';
import {heightData as waikiki02} from '../src/importedHeightfields/waikiki02.js';
import {heightData as waikiki03} from '../src/importedHeightfields/waikiki03.js';
import {heightData as waikiki04} from '../src/importedHeightfields/waikiki04.js';
import {heightData as waikiki05} from '../src/importedHeightfields/waikiki05.js';
import {heightData as waikiki06} from '../src/importedHeightfields/waikiki06.js';
import {heightData as agumbe} from '../src/importedHeightfields/agumbe.js';
import {heightData as waikiki07} from '../src/importedHeightfields/waikiki07.js';

const importedIds=['bigsur','agumbe','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','waikiki07'];
test('nine imported destinations have independent terrain identities and road templates',()=>{
 for(const id of importedIds){
  const map=IMPORTED_MAPS[id];
  assert.ok(map,id);
  assert.equal(map.terrainHeightfield,id);
  assert.equal(map.geometryAsset,'./assets/imported-worlds/'+id+'.glb');
  assert.ok(map.openWorldTemplate);
  assert.ok(Array.isArray(map.route)&&map.route.length>=8);
 }
});
test('all nine compressed Land elevation grids decode to their expected sample counts',()=>{
 assert.equal(bigSur.length,64*64);
 assert.equal(waikiki01.length,64*64);
 for(const grid of [waikiki02,waikiki03,waikiki04,waikiki05,waikiki06,agumbe,waikiki07])assert.equal(grid.length,24*24);
 for(const grid of [bigSur,waikiki01,waikiki02,waikiki03,waikiki04,waikiki05,waikiki06,agumbe,waikiki07]){
  assert.ok(grid instanceof Uint8Array);
  assert.ok(grid.some(value=>value>0));
  assert.ok(grid.some(value=>value<255));
 }
});

test('each of the nine imported destinations builds its own regional road and settlement geometry',()=>{
 for(const id of importedIds){
  const geometry=buildOpenWorldGeometry(IMPORTED_MAPS[id]);
  assert.ok(geometry.roads.length>100,id+' regional road coverage');
  assert.equal(geometry.innerDistricts.length,4,id+' inner district count');
  assert.equal(geometry.remoteTrailNetwork.trailCount,8,id+' remote trail coverage');
  assert.ok(geometry.roads.every(road=>[road.x,road.z,road.yaw,road.length,road.width].every(Number.isFinite)),id+' finite road geometry');
 }
});

test('runtime keeps every supplied map mesh layer renderable',()=>{
 const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 const loader=source.slice(source.indexOf('function loadImportedMapGeometry'),source.indexOf('function buildWorld'));
 assert.match(loader,/node\.visible=true/);
 assert.doesNotMatch(loader,/node\.visible=false/);
 assert.match(loader,/classifyImportedMapMesh\(node,\{ancestors\}\)/);
  assert.match(loader,/layerCounts\[classification\.layer\]\+\+/);
  assert.match(loader,/summarizeImportedMapMeshes\(meshLayerReports\)/);
 assert.match(loader,/classifiedMeshCount:layerSummary\.classifiedMeshCount/);
 assert.match(loader,/unclassifiedMeshCount:layerSummary\.unclassifiedMeshCount/);
});
