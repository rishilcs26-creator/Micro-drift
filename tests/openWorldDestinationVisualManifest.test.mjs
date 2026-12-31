import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOpenWorldDestinationVisualManifest} from '../src/openWorldDestinationVisualManifest.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('all eleven destinations produce complete cross-system visual manifests',()=>{
 const manifests=ids.map(id=>createOpenWorldDestinationVisualManifest(id));
 assert.ok(manifests.every(m=>m.destinationId&&m.landform&&m.roadTopology&&m.rockType&&m.groundSurface&&m.architectureStyle));
 assert.equal(new Set(manifests.map(m=>m.roadTopology)).size,11);
 assert.equal(new Set(manifests.map(m=>m.architectureStyle)).size,11);
 assert.equal(new Set(manifests.map(m=>m.waterColor)).size,11);
 assert.equal(new Set(manifests.map(m=>m.grassPalette.join(','))).size,11);
 assert.equal(new Set(manifests.map(m=>m.fogNear+':'+m.fogFar)).size,11);
 assert.equal(new Set(manifests.map(m=>m.mountain.mountainColor)).size,11);
 assert.equal(new Set(manifests.map(m=>[m.ecology.conifers,m.ecology.broadleaf,m.ecology.scrub].join(':'))).size,11);
 assert.equal(new Set(manifests.map(m=>[m.roadPbr.roughness,m.roadPbr.normalStrength,m.roadPbr.repeat].join(':'))).size,11);
 assert.ok(manifests.every(Object.isFrozen));
});
test('manifest generation is deterministic and safely falls back to Alpine Valley',()=>{
 assert.deepEqual(createOpenWorldDestinationVisualManifest('desk'),createOpenWorldDestinationVisualManifest('desk'));
 assert.deepEqual(createOpenWorldDestinationVisualManifest('unknown'),createOpenWorldDestinationVisualManifest('desk'));
});
test('main runtime snapshot and persistent map audit expose the same visual manifest',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/createOpenWorldDestinationVisualManifest\(map\.id\)/);
 assert.match(source,/destinationVisualManifest:openWorldDestinationVisualManifest/);
});
