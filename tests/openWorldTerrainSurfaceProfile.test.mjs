import test from 'node:test';
import assert from 'node:assert/strict';
import {getOpenWorldTerrainSurfaceProfile} from '../src/openWorldTerrainSurfaceProfile.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('all destination terrain surface masks are finite, bounded and frozen',()=>{
 const profiles=ids.map(id=>getOpenWorldTerrainSurfaceProfile(id));
 assert.equal(new Set(profiles.map(p=>p.destinationId)).size,11);
 for(const p of profiles){
  assert.ok(p.rockSlopeStart>=0&&p.rockSlopeStart<p.rockSlopeEnd&&p.rockSlopeEnd<=1);
  assert.ok(p.snowCoverage>=0&&p.snowCoverage<=1&&p.sandCoverage>=0&&p.sandCoverage<=1);
  assert.ok(p.snowLine>=0&&p.snowBlend>0&&p.sandLine>=0&&p.sandBlend>0);
  for(const key of ['rockTint','snowTint','sandTint'])assert.ok(Number.isInteger(p[key])&&p[key]>=0&&p[key]<=0xffffff);
  assert.ok(Object.isFrozen(p));
 }
});
test('alpine, glacial, dune and coastal destinations select distinct material masks',()=>{
 assert.ok(getOpenWorldTerrainSurfaceProfile('attic').snowCoverage>.8);
 assert.ok(getOpenWorldTerrainSurfaceProfile('painter').snowCoverage>.6);
 assert.ok(getOpenWorldTerrainSurfaceProfile('vinyl').sandCoverage>.9);
 assert.ok(getOpenWorldTerrainSurfaceProfile('pencil').rockSlopeStart<.2);
});
test('unknown destinations fall back to the desk terrain profile',()=>{
 assert.deepEqual(getOpenWorldTerrainSurfaceProfile('unknown'),getOpenWorldTerrainSurfaceProfile('desk'));
});
test('slope, altitude, sand, snow and wetness masks are wired to regional terrain LOD material',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 for(const token of ['terrainLodMaterial','uTerrainRockMap','uTerrainSandMap','uTerrainSnowMap','uTerrainSnowLine','uTerrainSandCoverage','vTerrainWorldNormal','uTerrainWetness'])assert.ok(source.includes(token),'missing terrain surface shader integration: '+token);
 assert.match(source,/new THREE\.Mesh\(geometry,terrainLodMaterial\)/);
 assert.match(source,/terrainSurfaceShader\.uniforms\.uTerrainWetness\.value=groundMoisture\.wetness/);
});
