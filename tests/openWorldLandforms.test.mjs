import test from 'node:test';
import assert from 'node:assert/strict';
import {OPEN_WORLD_LANDFORMS,sampleOpenWorldLandform} from '../src/openWorldLandforms.js';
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
