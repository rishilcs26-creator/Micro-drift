import test from 'node:test';
import assert from 'node:assert/strict';
import {OPEN_WORLD_LANDFORMS,sampleOpenWorldLandform,sampleOpenWorldFbm} from '../src/openWorldLandforms.js';
const samples=[[-800,-300],[-350,700],[0,0],[410,-620],[900,250],[1450,-1100]];
test('all eleven destination landforms are bounded, deterministic and morphologically distinct',()=>{
 assert.equal(OPEN_WORLD_LANDFORMS.length,11);
 const signatures=OPEN_WORLD_LANDFORMS.map(name=>samples.map(([x,z])=>sampleOpenWorldLandform(name,x,z,19).toFixed(5)).join(':'));
 assert.equal(new Set(signatures).size,11);
 for(const name of OPEN_WORLD_LANDFORMS)for(const [x,z] of samples){
  const a=sampleOpenWorldLandform(name,x,z,19),b=sampleOpenWorldLandform(name,x,z,19);
  assert.equal(a,b);assert.ok(a>=0&&a<=1);
 }
});
test('unknown landforms and non-finite sample inputs fail closed',()=>{
 assert.throws(()=>sampleOpenWorldLandform('unknown',0,0),RangeError);
 assert.throws(()=>sampleOpenWorldLandform('marine-cliffs',NaN,0),RangeError);
});


test('domain-warped fBm is deterministic, bounded and continuous in world space',()=>{
 const x=1234.56,z=-987.65,seed=31,a=sampleOpenWorldFbm(x,z,seed,.0028,3),b=sampleOpenWorldFbm(x,z,seed,.0028,3);
 assert.equal(a,b);assert.ok(a>=0&&a<=1);
 const adjacent=sampleOpenWorldFbm(x+.001,z,seed,.0028,3);
 assert.ok(Math.abs(adjacent-a)<1e-4,'world-space noise must remain continuous across nearby samples');
 assert.notEqual(a,sampleOpenWorldFbm(x,z,seed,.0028,1),'multiple octaves must add structure beyond the base octave');
});

test('fBm rejects invalid frequency and octave budgets',()=>{
 assert.throws(()=>sampleOpenWorldFbm(0,0,1,0,3),RangeError);
 assert.throws(()=>sampleOpenWorldFbm(0,0,1,.01,7),RangeError);
});


test('domain-warped landform samples remain continuous across adjacent world coordinates',()=>{
 for(const name of OPEN_WORLD_LANDFORMS){
  const x=731.25,z=-418.75,seed=29,a=sampleOpenWorldLandform(name,x,z,seed),b=sampleOpenWorldLandform(name,x+.01,z-.01,seed);
  assert.ok(Math.abs(a-b)<.001,name+' must not introduce visible world-space seams');
 }
});
