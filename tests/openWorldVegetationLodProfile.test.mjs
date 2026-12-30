import test from 'node:test';
import assert from 'node:assert/strict';
import {getOpenWorldVegetationLodProfile} from '../src/openWorldVegetationLodProfile.js';
const destinations=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];

test('all eleven destinations have valid biome-specific PC vegetation LOD profiles',()=>{
 const profiles=destinations.map(id=>getOpenWorldVegetationLodProfile(id));
 assert.equal(new Set(profiles.map(p=>p.destinationId)).size,11);
 for(const profile of profiles){
  assert.equal(profile.pc,true);
  assert.ok(profile.farDensityRatio>=.1&&profile.farDensityRatio<=.5);
  assert.ok(profile.detailDistanceScale>=.8&&profile.detailDistanceScale<=1.2);
  assert.equal(profile.minFarInstances,8);
 }
 assert.ok(getOpenWorldVegetationLodProfile('carpenter').farDensityRatio>getOpenWorldVegetationLodProfile('mechanic').farDensityRatio);
 assert.ok(getOpenWorldVegetationLodProfile('watch').farDensityRatio>getOpenWorldVegetationLodProfile('scholar').farDensityRatio);
});

test('mobile compatibility profiles use lower far density and shorter detail range',()=>{
 for(const id of destinations){
  const pc=getOpenWorldVegetationLodProfile(id,{pc:true}),mobile=getOpenWorldVegetationLodProfile(id,{pc:false});
  assert.ok(mobile.farDensityRatio<pc.farDensityRatio,id);
  assert.ok(mobile.detailDistanceScale<pc.detailDistanceScale,id);
  assert.equal(mobile.minFarInstances,5);
 }
});

test('unknown destination ids fall back safely to the alpine profile',()=>{
 assert.deepEqual(getOpenWorldVegetationLodProfile('unknown'),getOpenWorldVegetationLodProfile('desk'));
 assert.deepEqual(getOpenWorldVegetationLodProfile(null,{pc:false}),getOpenWorldVegetationLodProfile('desk',{pc:false}));
});
