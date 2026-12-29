import test from 'node:test';
import assert from 'node:assert/strict';
import {applyPCAtmosphereFogRange} from '../src/pcAtmosphereFog.js';

test('clear daytime atmosphere preserves the base linear fog range',()=>{
 const range=applyPCAtmosphereFogRange({near:650,far:1180});
 assert.equal(range.near,650);assert.equal(range.far,1180);
});
test('mist and night retain their established range response',()=>{
 const range=applyPCAtmosphereFogRange({near:650,far:1180,mistIntensity:.5,nightBlend:1});
 assert.ok(range.near>650*.95);assert.ok(range.near<650*1.1);
 assert.ok(range.far>1180*.9);assert.ok(range.far<1180*1.2);
});
test('PC atmospheric density increases aerial perspective monotonically',()=>{
 const clear=applyPCAtmosphereFogRange({near:650,far:1180,fogDensityScale:1});
 const dense=applyPCAtmosphereFogRange({near:650,far:1180,fogDensityScale:1.34});
 assert.ok(dense.near<clear.near);assert.ok(dense.far<clear.far);
});
test('invalid or extreme inputs remain finite and ordered',()=>{
 const range=applyPCAtmosphereFogRange({near:NaN,far:Infinity,mistIntensity:99,nightBlend:-4,fogDensityScale:99});
 assert.ok(Number.isFinite(range.near));assert.ok(Number.isFinite(range.far));assert.ok(range.far>range.near);
});
