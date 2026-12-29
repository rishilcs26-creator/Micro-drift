import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePhoneGraphicsMode,getPhoneGraphicsProfile} from '../src/phoneGraphicsSettings.js';
test('phone graphics mode defaults safely to adaptive',()=>assert.equal(normalizePhoneGraphicsMode('unknown'),'auto'));
test('reduced phone profile lowers pixel ratio, render scale and shadow tier',()=>{
 const p=getPhoneGraphicsProfile('reduced',3);
 assert.equal(p.pixelRatio,.9);assert.equal(p.renderScale,.78);assert.equal(p.shadowTier,2);
});
test('adaptive profile preserves capped device pixel ratio',()=>{
 const p=getPhoneGraphicsProfile('auto',2);
 assert.equal(p.pixelRatio,1.25);assert.equal(p.renderScale,1);assert.equal(p.shadowTier,0);
});
test('invalid device pixel ratio uses safe fallback',()=>{
 const p=getPhoneGraphicsProfile('reduced',NaN);assert.equal(p.pixelRatio,.9);
});
