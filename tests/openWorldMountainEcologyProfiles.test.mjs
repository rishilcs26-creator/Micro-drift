import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getOpenWorldMountainEcologyProfile} from '../src/openWorldMountainEcologyProfiles.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('all destinations have distinct mountain ecology populations and palettes',()=>{
 const profiles=ids.map(id=>getOpenWorldMountainEcologyProfile(id));
 assert.equal(new Set(profiles.map(p=>[p.coniferCount,p.broadleafCount,p.scrubCount].join(':'))).size,11);
 assert.equal(new Set(profiles.map(p=>[p.meadowGrass,p.meadowFlower].join(':'))).size,11);
 assert.ok(profiles.every(p=>p.coniferCount<=180&&p.broadleafCount<=120&&p.scrubCount<=260));
 assert.ok(profiles.every(p=>p.grassCount<=700&&p.flowerCount<=240));
 assert.ok(profiles.every(p=>[p.coniferTrunk,p.coniferCanopy,p.broadleafTrunk,p.broadleafCanopy,p.scrub,p.meadowGrass,p.meadowFlower].every(c=>Number.isInteger(c)&&c>=0&&c<=0xffffff)));
 assert.ok(profiles.every(Object.isFrozen));
});
test('unknown mountain ecology profile falls back safely',()=>assert.deepEqual(getOpenWorldMountainEcologyProfile('unknown'),getOpenWorldMountainEcologyProfile('desk')));
test('main scene routes ecology populations and materials through destination profiles',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/getOpenWorldMountainEcologyProfile\(map\.id\)/);
 assert.match(source,/coniferCount:mountainEcologyProfile\.coniferCount/);
 assert.match(source,/broadleafCount:mountainEcologyProfile\.broadleafCount/);
 assert.match(source,/scrubCount:mountainEcologyProfile\.scrubCount/);
 assert.match(source,/grassCount:mountainEcologyProfile\.grassCount/);
 assert.match(source,/flowerCount:mountainEcologyProfile\.flowerCount/);
 assert.match(source,/coniferCanopy:mat\(mountainEcologyProfile\.coniferCanopy/);
 assert.match(source,/broadleafCanopy:mat\(mountainEcologyProfile\.broadleafCanopy/);
 assert.match(source,/meadowGrassMaterial=mat\(mountainEcologyProfile\.meadowGrass/);
 assert.match(source,/meadowFlowerMaterial=mat\(mountainEcologyProfile\.meadowFlower/);
});
