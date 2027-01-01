import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getOpenWorldMountainProfile,OPEN_WORLD_MOUNTAIN_PROFILE_IDS} from '../src/openWorldMountainProfiles.js';
test('all destinations have distinct mountain silhouettes and geological palettes',()=>{
 const profiles=OPEN_WORLD_MOUNTAIN_PROFILE_IDS.map(id=>getOpenWorldMountainProfile(id));
 assert.equal(profiles.length,11);
 assert.equal(new Set(profiles.map(p=>[p.peakWidthScale,p.angularSpread,p.geologyAmplitude,p.foothillLift,p.valleyDepth].join(':'))).size,11);
 assert.equal(new Set(profiles.map(p=>p.mountainColor)).size,11);
 assert.equal(new Set(profiles.map(p=>p.rockColor)).size,11);
 assert.ok(profiles.every(p=>p.peakWidthScale>=.7&&p.peakWidthScale<=1.5));
 assert.ok(profiles.every(p=>p.angularSpread>=.6&&p.angularSpread<=1.9));
 assert.ok(profiles.every(p=>p.geologyAmplitude>=0&&p.geologyAmplitude<=20));
 assert.ok(profiles.every(p=>p.cliffPalette.facets.length===6&&p.cliffPalette.facets.every(c=>c.length===3&&c.every(v=>v>=0&&v<=1))));
 assert.ok(profiles.every(Object.isFrozen));
});
test('unknown mountain profile falls back safely',()=>assert.deepEqual(getOpenWorldMountainProfile('unknown'),getOpenWorldMountainProfile('desk')));

test('main world generation routes regional geology into mountains, strata and cliffs',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/getOpenWorldMountainProfile\(map\.id\)/);
 assert.match(source,/widthScale:mountainWidthScale/);
 assert.match(source,/angularSpread:mountainProfile\.angularSpread/);
 assert.match(source,/geologyAmplitude:mountainProfile\.geologyAmplitude/);
 assert.match(source,/mat\(mountainProfile\.mountainColor/);
 assert.match(source,/rockGeometry\.setAttribute\('color',new THREE\.Float32BufferAttribute\(rockStrata\.colors,3\)\)/);\n assert.match(source,/new THREE\.MeshStandardMaterial\(\{color:mountainProfile\.rockColor,vertexColors:true,roughness:\.98,metalness:0\}\)/);
 assert.match(source,/palette:mountainProfile\.cliffPalette/);
});
