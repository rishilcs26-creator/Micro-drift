import test from 'node:test';
import assert from 'node:assert/strict';
import {configurePCShadowQuality,listPCShadowProfiles,selectPCShadowProfile} from '../src/pcShadowQuality.js';
test('PC shadow tiers scale resolution and tighten coverage for sharper texels',()=>{
 const [standard,high,ultra]=listPCShadowProfiles();
 assert.equal(standard.mapSize,2048);assert.equal(high.mapSize,3072);assert.equal(ultra.mapSize,4096);
 assert.ok(standard.halfExtent>high.halfExtent&&high.halfExtent>ultra.halfExtent);
});
test('hardware selection is conservative when memory is unknown or limited',()=>{
 assert.equal(selectPCShadowProfile({hardwareConcurrency:4,deviceMemory:4}).id,'standard');
 assert.equal(selectPCShadowProfile({hardwareConcurrency:8,deviceMemory:8}).id,'high');
 assert.equal(selectPCShadowProfile({hardwareConcurrency:16,deviceMemory:16}).id,'ultra');
 assert.equal(selectPCShadowProfile({hardwareConcurrency:32,deviceMemory:null}).id,'high');
});
test('configuration updates map size, frustum, bias and projection',()=>{
 let updated=0;const light={shadow:{mapSize:{set(x,y){this.x=x;this.y=y;}},camera:{updateProjectionMatrix(){updated++;}},}};
 const p=configurePCShadowQuality(light,{hardwareConcurrency:16,deviceMemory:16});
 assert.equal(p.id,'ultra');assert.equal(light.shadow.mapSize.x,4096);
 assert.equal(light.shadow.camera.left,-185);assert.equal(light.shadow.camera.far,760);
 assert.equal(updated,1);assert.equal(light.shadow.needsUpdate,true);
});
test('invalid lights fail clearly',()=>assert.throws(()=>configurePCShadowQuality(null),/directional light/));
