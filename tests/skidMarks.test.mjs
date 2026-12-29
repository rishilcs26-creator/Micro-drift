import test from 'node:test';
import assert from 'node:assert/strict';
import {getSkidAlpha,getSkidSurfaceTint,shouldEmitSkidMarks} from '../src/skidMarks.js';
test('asphalt deposits are darker and stronger than wet spray marks',()=>{assert.ok(getSkidSurfaceTint('asphalt')[3]>getSkidSurfaceTint('wet')[3]);assert.ok(getSkidAlpha(.8,'asphalt')>getSkidAlpha(.8,'wet'));});
test('off-road rubber tint remains distinct from asphalt',()=>{assert.notDeepEqual(getSkidSurfaceTint('gravel'),getSkidSurfaceTint('asphalt'));assert.deepEqual(getSkidSurfaceTint('dirt'),getSkidSurfaceTint('sand'));});
test('slip alpha is clamped and suppressed for zero slip',()=>{assert.equal(getSkidAlpha(0),0);assert.ok(getSkidAlpha(1e9)<=.92);assert.ok(getSkidAlpha(.6)>0);});
test('surface tint channels remain in normalized range',()=>{for(const surface of ['asphalt','wet','gravel','dirt','sand','mud'])for(const channel of getSkidSurfaceTint(surface))assert.ok(channel>=0&&channel<=1);});
test('skid emission requires active drift, sufficient speed, slip and elapsed interval',()=>{const sim={drifting:true,speed:12,slipAngle:.3};assert.equal(shouldEmitSkidMarks(sim,.1,.095),true);assert.equal(shouldEmitSkidMarks(sim,.02,.095),false);assert.equal(shouldEmitSkidMarks({...sim,speed:2},.2,.095),false);assert.equal(shouldEmitSkidMarks({...sim,slipAngle:.02},.2,.095),false);assert.equal(shouldEmitSkidMarks({...sim,drifting:false},.2,.095),false);assert.equal(shouldEmitSkidMarks(null,.2,.095),false);});
