import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPCGraphicsProfile,getPCGraphicsProfile,normalizePCGraphicsMode} from '../src/pcGraphicsControl.js';
test('PC graphics mode safely normalizes unknown preferences',()=>assert.equal(normalizePCGraphicsMode('cinema'),'auto'));
test('automatic PC profile uses conservative hardware hints',()=>{
 assert.equal(getPCGraphicsProfile('auto',{hardwareConcurrency:4,deviceMemory:4}).id,'standard');
 assert.equal(getPCGraphicsProfile('auto',{hardwareConcurrency:8,deviceMemory:8}).id,'high');
 assert.equal(getPCGraphicsProfile('auto',{hardwareConcurrency:16,deviceMemory:16}).id,'ultra');
 assert.equal(getPCGraphicsProfile('auto',{hardwareConcurrency:32,deviceMemory:null}).id,'high');
});
test('manual profiles expose progressively higher pixel and shadow budgets',()=>{
 const s=getPCGraphicsProfile('standard'),h=getPCGraphicsProfile('high'),u=getPCGraphicsProfile('ultra');
 assert.deepEqual([s.maxPixelRatio,h.maxPixelRatio,u.maxPixelRatio],[1.5,1.75,2]);
 assert.deepEqual([s.shadowMapSize,h.shadowMapSize,u.shadowMapSize],[2048,3072,4096]);
});
test('renderer and directional shadow light receive the selected profile',()=>{
 let ratio=0,projection=0,disposed=0;
 const renderer={setPixelRatio(v){ratio=v;}};
 const light={shadow:{mapSize:{set(x,y){this.x=x;this.y=y;}},camera:{updateProjectionMatrix(){projection++;}},map:{dispose(){disposed++;}}}};
 const p=getPCGraphicsProfile('ultra');
 applyPCGraphicsProfile(renderer,light,p,3);
 assert.equal(ratio,2);assert.equal(light.shadow.mapSize.x,4096);
 assert.equal(light.shadow.camera.left,-185);assert.equal(light.shadow.camera.far,760);
 assert.equal(projection,1);assert.equal(disposed,1);assert.equal(light.shadow.map,null);
});
test('profile application rejects missing renderer',()=>assert.throws(()=>applyPCGraphicsProfile(null,null,getPCGraphicsProfile('high')),/renderer/));
