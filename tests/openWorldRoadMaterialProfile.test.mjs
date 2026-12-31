import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getOpenWorldRoadMaterialProfile} from '../src/openWorldRoadMaterialProfile.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('all destinations have bounded authored asphalt PBR responses',()=>{
 const profiles=ids.map(id=>getOpenWorldRoadMaterialProfile(id));
 assert.ok(profiles.every(p=>p.roughness>=.7&&p.roughness<=.98));
 assert.ok(profiles.every(p=>p.normalStrength>=.3&&p.normalStrength<=.85));
 assert.ok(profiles.every(p=>p.bumpScale>=.018&&p.bumpScale<=.052));
 assert.ok(profiles.every(p=>p.repeat>=7&&p.repeat<=10));
 assert.ok(profiles.every(Object.isFrozen));
});
test('road PBR profiles are unique across all eleven destinations',()=>{
 const signatures=ids.map(id=>{const p=getOpenWorldRoadMaterialProfile(id);return [p.roughness,p.normalStrength,p.bumpScale,p.repeat].join(':');});
 assert.equal(new Set(signatures).size,11);
});
test('unknown road profile falls back safely',()=>assert.deepEqual(getOpenWorldRoadMaterialProfile('unknown'),getOpenWorldRoadMaterialProfile('desk')));
test('main scene uses destination road roughness, normal strength and texture repeat',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/getOpenWorldRoadMaterialProfile\(map\.id\)/);
 assert.match(source,/texturedMaterial\(map\.road,'asphalt',roadMaterialProfile\.roughness/);
 assert.match(source,/normalScale:new THREE\.Vector2\(roadMaterialProfile\.normalStrength/);
 assert.match(source,/setSurfaceRepeat\('asphalt',roadMaterialProfile\.repeat\)/);
});
