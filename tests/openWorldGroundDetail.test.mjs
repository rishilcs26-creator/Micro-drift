import test from 'node:test';
import assert from 'node:assert/strict';
import {createOpenWorldGroundDetailConfig} from '../src/openWorldGroundDetail.js';
test('ground detail defaults to denser PC geometry and tighter texture repetition',()=>{const p=createOpenWorldGroundDetailConfig();assert.equal(p.textureRepeat,18);assert.equal(p.pcSubdivisions,8);assert.equal(p.mobileSubdivisions,4);});
test('ground detail settings are configurable and immutable',()=>{const p=createOpenWorldGroundDetailConfig({textureRepeat:12,pcSubdivisions:10,mobileSubdivisions:5});assert.equal(p.textureRepeat,12);assert.equal(p.pcSubdivisions,10);assert.equal(p.mobileSubdivisions,5);assert.equal(Object.isFrozen(p),true);});
test('rejects invalid scales, texture repetition and geometry density',()=>{assert.throws(()=>createOpenWorldGroundDetailConfig({macroScale:.8,mesoScale:.2}),RangeError);assert.throws(()=>createOpenWorldGroundDetailConfig({textureRepeat:0}),RangeError);assert.throws(()=>createOpenWorldGroundDetailConfig({pcSubdivisions:3}),RangeError);assert.throws(()=>createOpenWorldGroundDetailConfig({mobileSubdivisions:9}),RangeError);});
