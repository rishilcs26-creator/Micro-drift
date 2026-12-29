import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleTireTreadResponse,TIRE_TREAD_PATTERNS} from '../src/tireTreadDynamics.js';
test('all supported tread patterns return finite bounded responses',()=>{
 assert.deepEqual(TIRE_TREAD_PATTERNS,['road','allTerrain','mudTerrain','snowTerrain']);
 for(const pattern of TIRE_TREAD_PATTERNS)for(const surface of ['asphalt','wetAsphalt','grass','dirt','gravel','sand','mud','snow','ice']){
  const result=sampleTireTreadResponse({pattern,surface,load:.65,patchArea:.018,slipRatio:.35,slipAngle:.2,speed:16});
  assert.ok(Number.isFinite(result.tractionFactor)&&result.tractionFactor>=.2&&result.tractionFactor<=1.42);
  assert.ok(Number.isFinite(result.rollingResistanceFactor));
 }
});
test('mud tread gives stronger mud bite than road tread',()=>{
 const mud=sampleTireTreadResponse({pattern:'mudTerrain',surface:'mud',load:.7,slipRatio:.25});
 const road=sampleTireTreadResponse({pattern:'road',surface:'mud',load:.7,slipRatio:.25});
 assert.ok(mud.tractionFactor>road.tractionFactor);
});
test('snow tread is specialised for snow and ice without dominating asphalt',()=>{
 const snow=sampleTireTreadResponse({pattern:'snowTerrain',surface:'snow'});
 const road=sampleTireTreadResponse({pattern:'road',surface:'snow'});
 const ice=sampleTireTreadResponse({pattern:'snowTerrain',surface:'ice'});
 assert.ok(snow.tractionFactor>road.tractionFactor);
 assert.ok(ice.tractionFactor>.8);
 assert.ok(snow.tractionFactor<1.42);
});
test('road tread favours paved surfaces over deep loose ground',()=>{
 const asphalt=sampleTireTreadResponse({pattern:'road',surface:'asphalt'});
 const sand=sampleTireTreadResponse({pattern:'road',surface:'sand'});
 assert.ok(asphalt.tractionFactor>sand.tractionFactor);
});
test('mud tread has bounded self-cleaning as wheel slip rises',()=>{
 const low=sampleTireTreadResponse({pattern:'mudTerrain',surface:'mud',slipRatio:.1});
 const high=sampleTireTreadResponse({pattern:'mudTerrain',surface:'mud',slipRatio:.9});
 assert.ok(high.selfCleaningFactor>low.selfCleaningFactor);
 assert.ok(high.tractionFactor<=1.42);
});
test('excessive wheelspin and lateral scrub reduce soft-ground bite',()=>{
 const calm=sampleTireTreadResponse({pattern:'allTerrain',surface:'sand',slipRatio:.1,slipAngle:.1});
 const spin=sampleTireTreadResponse({pattern:'allTerrain',surface:'sand',slipRatio:1.4,slipAngle:1.1});
 assert.ok(spin.tractionFactor<calm.tractionFactor);
});
test('airborne tyres have no tread traction',()=>{
 const result=sampleTireTreadResponse({pattern:'mudTerrain',surface:'mud',airborne:true});
 assert.equal(result.tractionFactor,.72);
});
test('unknown patterns and malformed values fall back safely',()=>{
 const result=sampleTireTreadResponse({pattern:'unknown',surface:'sand',load:NaN,patchArea:Infinity,slipRatio:NaN});
 assert.equal(result.pattern,'allTerrain');
 assert.ok(Number.isFinite(result.tractionFactor));
});
