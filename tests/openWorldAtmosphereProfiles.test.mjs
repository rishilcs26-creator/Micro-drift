import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getOpenWorldAtmosphereProfile} from '../src/openWorldAtmosphereProfiles.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic','bigsur','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','agumbe','waikiki07'];
test('all destinations have distinct bounded aerial perspective distances',()=>{
 const profiles=ids.map(id=>getOpenWorldAtmosphereProfile(id));
 assert.equal(new Set(profiles.map(p=>p.fogNear+':'+p.fogFar)).size,20);
 assert.ok(profiles.every(p=>p.fogNear>=400&&p.fogNear<=1600));
 assert.ok(profiles.every(p=>p.fogFar>=2000&&p.fogFar<=5400));
 assert.ok(profiles.every(p=>p.fogFar>p.fogNear*2));
 assert.ok(profiles.every(Object.isFrozen));
 const imported=profiles.slice(11);
 assert.equal(new Set(imported.map(p=>p.fogNear+':'+p.fogFar)).size,9);
 assert.ok(imported.every(p=>p.fogNear>=400&&p.fogFar>p.fogNear*2));
});
test('unknown destination fog profile falls back safely',()=>assert.deepEqual(getOpenWorldAtmosphereProfile('unknown'),getOpenWorldAtmosphereProfile('desk')));
test('main scene applies regional fog distances while retaining map-authored fog colour',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/getOpenWorldAtmosphereProfile\(map\.id\)/);
 assert.match(source,/new THREE\.Fog\(map\.fog,atmosphereProfile\.fogNear,atmosphereProfile\.fogFar\)/);
});
