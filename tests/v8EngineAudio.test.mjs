import test from 'node:test';
import assert from 'node:assert/strict';
import {createV8EngineAudio,sampleV8AudioParameters} from '../src/v8EngineAudio.js';

test('V8 firing cadence follows the eight-cylinder four-stroke cycle across the rev range',()=>{
 const idle=sampleV8AudioParameters({rpm:900}),redline=sampleV8AudioParameters({rpm:7200});
 assert.equal(idle.firingHz,60);assert.equal(redline.firingHz,480);
 assert.equal(idle.crankHz,15);assert.equal(redline.crankHz,120);
 assert.ok(redline.upperOrderHz>idle.upperOrderHz);
});

test('engine, intake and tyre audio respond to throttle, boost, slip and pause',()=>{
 const idle=sampleV8AudioParameters({rpm:900,active:true});
 const loaded=sampleV8AudioParameters({rpm:4200,throttle:.9,boost:true,active:true});
 const drifting=sampleV8AudioParameters({rpm:5200,throttle:.8,slipAngle:.9,wheelSlipRatio:.5,active:true});
 const paused=sampleV8AudioParameters({rpm:4200,throttle:1,active:false});
 assert.ok(loaded.engineLevel>idle.engineLevel);
 assert.ok(loaded.intakeLevel>idle.intakeLevel);
 assert.ok(drifting.tireSquealLevel>0);
 assert.equal(paused.engineLevel,0);assert.equal(paused.intakeLevel,0);assert.equal(paused.tireSquealLevel,0);
});

test('audio controls clamp volume and safely degrade when Web Audio is unavailable',()=>{
 const audio=createV8EngineAudio({AudioContextClass:null});
 assert.equal(audio.available,false);assert.equal(audio.unlock(),false);
 assert.equal(audio.setVolume(1.5),1);assert.equal(audio.volume,1);
 audio.setEnabled(false);audio.update({active:true,rpm:5000,throttle:1});audio.dispose();
 assert.equal(audio.enabled,false);
});

test('invalid telemetry remains finite and bounded for sound synthesis',()=>{
 const p=sampleV8AudioParameters({rpm:Infinity,throttle:NaN,speed:NaN,slipAngle:Infinity,wheelSlipRatio:NaN});
 for(const value of Object.values(p))if(typeof value==='number')assert.ok(Number.isFinite(value));
 assert.equal(p.rpm,900);assert.equal(p.firingHz,60);assert.equal(p.tireSquealLevel,0);
});
