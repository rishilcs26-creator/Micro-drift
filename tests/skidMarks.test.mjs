import test from 'node:test';
import assert from 'node:assert/strict';
import {getSkidAlpha,getSkidSurfaceTint} from '../src/skidMarks.js';
test('asphalt deposits are darker and stronger than wet spray marks',()=>{assert.ok(getSkidSurfaceTint('asphalt')[3]>getSkidSurfaceTint('wet')[3]);assert.ok(getSkidAlpha(.8,'asphalt')>getSkidAlpha(.8,'wet'));});
test('off-road rubber and dust tint remains distinct from asphalt',()=>{assert.notDeepEqual(getSkidSurfaceTint('gravel'),getSkidSurfaceTint('asphalt'));assert.deepEqual(getSkidSurfaceTint('dirt'),getSkidSurfaceTint('sand'));});
test('slip alpha is clamped and suppressed for zero slip',()=>{assert.equal(getSkidAlpha(0),0);assert.ok(getSkidAlpha(1e9)<=.92);assert.ok(getSkidAlpha(.6)>0);});
test('surface tint helper returns rgba channels in bounded range',()=>{for(const surface of ['asphalt','wet','gravel','dirt','sand','mud'])for(const v of getSkidSurfaceTint(surface))assert.ok(v>=0&&v<=1);});
