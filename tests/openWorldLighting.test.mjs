import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldLightingProfile,sampleOpenWorldLighting} from '../src/openWorldLighting.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic','bigsur','waikiki01','waikiki02','waikiki03','waikiki04','waikiki05','waikiki06','agumbe','waikiki07'];
test('all open-world destinations receive stable lighting profiles',()=>{
 for(const id of ids){const profile=createOpenWorldLightingProfile(id);assert.equal(profile.mapId,id);assert.ok(profile.cycleSeconds>0);assert.ok(Object.isFrozen(profile));}
 assert.deepEqual(createOpenWorldLightingProfile('unknown'),createOpenWorldLightingProfile('desk'));
 const imported=ids.slice(11).map(id=>createOpenWorldLightingProfile(id));
 assert.equal(new Set(imported.map(profile=>profile.phaseOffset)).size,9);
 assert.ok(imported.every(profile=>profile.phaseOffset>0&&profile.phaseOffset<.05));
});
test('cycle begins in daylight and progresses through dusk, night and dawn',()=>{
 const profile=createOpenWorldLightingProfile('desk');
 const noon=sampleOpenWorldLighting(profile,0),dusk=sampleOpenWorldLighting(profile,195),night=sampleOpenWorldLighting(profile,360),dawn=sampleOpenWorldLighting(profile,630);
 assert.ok(noon.daylight>.99&&noon.sunIntensity>2.9);
 assert.ok(dusk.nightBlend>.3&&dusk.nightBlend<.8);
 assert.ok(night.nightBlend>.99&&night.sunIntensity===0);
 assert.ok(dawn.daylight>.99);
});
test('lighting samples are deterministic, immutable and bounded',()=>{
 const profile=createOpenWorldLightingProfile('watch'),a=sampleOpenWorldLighting(profile,123),b=sampleOpenWorldLighting(profile,123);
 assert.deepEqual(a,b);assert.ok(Object.isFrozen(a));
 for(const key of ['daylight','nightBlend','sunIntensity','ambientIntensity','fillIntensity'])assert.ok(a[key]>=0&&a[key]<=3.2);
 for(const key of ['sunX','sunZ','sunHeight','phase'])assert.ok(Number.isFinite(a[key]));
});
test('invalid elapsed time and invalid profiles fall back safely',()=>{
 const result=sampleOpenWorldLighting({},NaN);
 assert.ok(Number.isFinite(result.phase));assert.ok(result.daylight>=0&&result.daylight<=1);
 assert.deepEqual(sampleOpenWorldLighting({},-100),sampleOpenWorldLighting({},0));
});
test('cycle wraps cleanly and destination phase offsets remain small',()=>{
 const profile=createOpenWorldLightingProfile('pencil');
 assert.deepEqual(sampleOpenWorldLighting(profile,profile.cycleSeconds),sampleOpenWorldLighting(profile,0));
 assert.ok(profile.phaseOffset>=0&&profile.phaseOffset<.05);
});
