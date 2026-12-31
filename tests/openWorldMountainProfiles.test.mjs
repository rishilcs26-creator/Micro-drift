import test from 'node:test';
import assert from 'node:assert/strict';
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
