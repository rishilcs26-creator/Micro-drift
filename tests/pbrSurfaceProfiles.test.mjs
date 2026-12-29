import test from 'node:test';
import assert from 'node:assert/strict';
import {getPbrSurfaceProfile,listPbrSurfaceProfiles} from '../src/pbrSurfaceProfiles.js';

test('PBR surface profiles cover the driving and scenery material families',()=>{
 const profiles=listPbrSurfaceProfiles();
 for(const kind of ['asphalt','grass','dirt','gravel','rock','sand','mud','snow','concrete','rubber','paint'])assert.ok(profiles.includes(kind),kind+' profile is present');
});

test('PBR roughness and normal response values stay within physically useful bounds',()=>{
 for(const kind of listPbrSurfaceProfiles()){
  const profile=getPbrSurfaceProfile(kind);
  assert.ok(profile.roughness>=0&&profile.roughness<=1,kind+' roughness');
  assert.ok(profile.roughnessVariation>=0&&profile.roughnessVariation<=.25,kind+' roughness variation');
  assert.ok(profile.normalStrength>=0&&profile.normalStrength<=1,kind+' normal strength');
 }
});

test('road asphalt is rougher than automotive paint and wet-look material families remain distinct',()=>{
 assert.ok(getPbrSurfaceProfile('asphalt').roughness>getPbrSurfaceProfile('paint').roughness);
 assert.ok(getPbrSurfaceProfile('rubber').roughness>getPbrSurfaceProfile('paint').roughness);
 assert.ok(getPbrSurfaceProfile('rock').normalStrength>getPbrSurfaceProfile('snow').normalStrength);
});
