import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateWetSurfaceGrip,DEFAULT_WET_GRIP_RETENTION} from '../src/wetSurfaceGrip.js';

test('dry surface preserves its calibrated dry grip exactly',()=>{
 for(const surface of ['asphalt','concrete','gravel','dirt']){
  const result=calculateWetSurfaceGrip({dryGrip:1.17,wetness:0,surface});
  assert.equal(result.effectiveGrip,1.17);
  assert.equal(result.gripMultiplier,1);
 }
});
test('wet grip decreases monotonically as water film increases',()=>{
 let previous=1;
 for(let i=0;i<=100;i++){
  const grip=calculateWetSurfaceGrip({dryGrip:1,wetness:i/100,surface:'asphalt'}).effectiveGrip;
  assert.ok(grip<=previous+1e-12);
  previous=grip;
 }
 assert.ok(previous<1);
});
test('surface families retain different calibrated wet grip fractions',()=>{
 const asphalt=calculateWetSurfaceGrip({wetness:1,surface:'asphalt'});
 const gravel=calculateWetSurfaceGrip({wetness:1,surface:'gravel'});
 assert.ok(gravel.effectiveGrip>asphalt.effectiveGrip);
 assert.equal(asphalt.gripMultiplier,DEFAULT_WET_GRIP_RETENTION.asphalt);
 assert.equal(gravel.gripMultiplier,DEFAULT_WET_GRIP_RETENTION.gravel);
});
test('dry grip scales linearly without changing the wet response fraction',()=>{
 const a=calculateWetSurfaceGrip({dryGrip:.8,wetness:.6,surface:'concrete'});
 const b=calculateWetSurfaceGrip({dryGrip:1.6,wetness:.6,surface:'concrete'});
 assert.equal(b.effectiveGrip,a.effectiveGrip*2);
 assert.equal(a.gripMultiplier,b.gripMultiplier);
});
test('invalid wetness and retention inputs are safely bounded',()=>{
 assert.equal(calculateWetSurfaceGrip({wetness:4,surface:'asphalt'}).wetness,1);
 assert.equal(calculateWetSurfaceGrip({wetness:-2,surface:'asphalt'}).wetness,0);
 assert.equal(calculateWetSurfaceGrip({wetness:1,wetGripRetention:2}).gripMultiplier,1);
 assert.equal(calculateWetSurfaceGrip({wetness:1,wetGripRetention:-2}).gripMultiplier,0);
});
test('unknown surface names use a conservative documented fallback',()=>{
 const result=calculateWetSurfaceGrip({dryGrip:1,wetness:1,surface:'unknown-material'});
 assert.equal(result.wetGripRetention,.72);
 assert.equal(result.effectiveGrip,.72);
});
test('custom wetness exponent changes film progression but not dry or saturated endpoints',()=>{
 const early=calculateWetSurfaceGrip({wetness:.5,wetnessExponent:2,surface:'asphalt'});
 const defaultEarly=calculateWetSurfaceGrip({wetness:.5,surface:'asphalt'});
 assert.ok(early.effectiveGrip>defaultEarly.effectiveGrip);
 assert.equal(calculateWetSurfaceGrip({wetness:0,wetnessExponent:2}).effectiveGrip,1);
 assert.equal(calculateWetSurfaceGrip({wetness:1,wetnessExponent:2,surface:'asphalt'}).effectiveGrip,.68);
});
