import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getRoadSurfaceElevationProfile} from '../src/roadSurfaceElevation.js';

test('open-world road layers clear the zero-height terrain corridor in a stable stepped stack',()=>{
 const levels=getRoadSurfaceElevationProfile(true);
 assert.ok(levels.earthwork>0);
 assert.ok(levels.emergencyShoulder>levels.earthwork);
 assert.ok(levels.shoulder>levels.emergencyShoulder);
 assert.ok(levels.asphalt>levels.shoulder);
 assert.ok(Object.isFrozen(levels));
});
test('legacy circuit road elevations remain unchanged',()=>{
 assert.deepEqual(getRoadSurfaceElevationProfile(false),{
  earthwork:-.052,emergencyShoulder:-.039,shoulder:-.034,asphalt:-.026
 });
});
test('open-world ribbon meshes use terrain-clearance elevations',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/getRoadSurfaceElevationProfile\(openWorldLayout\)/);
 assert.match(source,/conformRoadEarthworkRibbon\(outer\.positions,terrainHeightAt\.heightAt/);
 assert.match(source,/earth\.position\.y=0/);
 assert.match(source,/hardShoulder\.position\.y=roadSurfaceElevation\.emergencyShoulder/);
 assert.match(source,/verge\.position\.y=roadSurfaceElevation\.shoulder/);
 assert.match(source,/roadMesh\.position\.y=roadSurfaceElevation\.asphalt/);
});
