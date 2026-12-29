import test from 'node:test';
import assert from 'node:assert/strict';
import {createV8EngineAudio,sampleV8AudioParameters,sampleGearShiftAudioParameters} from '../src/v8EngineAudio.js';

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


test('rolling tyre texture follows road speed and destination surface',()=>{
 const asphalt=sampleV8AudioParameters({speed:24,surface:'asphalt',active:true});
 const gravel=sampleV8AudioParameters({speed:24,surface:'gravel',active:true});
 const stopped=sampleV8AudioParameters({speed:0,surface:'gravel',active:true});
 const paused=sampleV8AudioParameters({speed:24,surface:'gravel',active:false});
 assert.ok(gravel.roadNoiseLevel>asphalt.roadNoiseLevel);
 assert.ok(gravel.roadNoiseCutoff>asphalt.roadNoiseCutoff);
 assert.equal(stopped.roadNoiseLevel,0);
 assert.equal(paused.roadNoiseLevel,0);
});

test('rolling tyre texture remains finite for unknown surfaces and malformed telemetry',()=>{
 const p=sampleV8AudioParameters({speed:Infinity,surface:'unknown',wheelSlipRatio:NaN});
 assert.ok(Number.isFinite(p.roadNoiseLevel));
 assert.ok(Number.isFinite(p.roadNoiseCutoff));
 assert.equal(p.roadNoiseLevel,0);
});

test('high-rpm throttle lift produces an overrun signature while loaded acceleration does not',()=>{
 const lift=sampleV8AudioParameters({rpm:5200,throttle:.02,active:true});
 const loaded=sampleV8AudioParameters({rpm:5200,throttle:.85,active:true});
 const paused=sampleV8AudioParameters({rpm:5200,throttle:0,active:false});
 assert.ok(lift.overrunLevel>loaded.overrunLevel);
 assert.equal(paused.overrunLevel,0);
});

test('redline limiter blend engages progressively and remains bounded',()=>{
 const below=sampleV8AudioParameters({rpm:6400,throttle:1,active:true});
 const near=sampleV8AudioParameters({rpm:6900,throttle:1,active:true});
 const redline=sampleV8AudioParameters({rpm:7200,throttle:1,active:true});
 assert.equal(below.limiterBlend,0);
 assert.ok(near.limiterBlend>0&&near.limiterBlend<1);
 assert.equal(redline.limiterBlend,1);
 assert.ok(redline.overrunLevel>=0&&redline.overrunLevel<=1);
});

test('upshifts and downshifts have distinct transient signatures',()=>{
 const up=sampleGearShiftAudioParameters({previousGear:2,gear:3,rpm:4800,throttle:.8});
 const down=sampleGearShiftAudioParameters({previousGear:4,gear:2,rpm:4800,throttle:.8});
 assert.equal(up.direction,'upshift');
 assert.equal(down.direction,'downshift');
 assert.ok(down.frequency>up.frequency);
 assert.ok(down.gain>up.gain);
 assert.ok(down.duration>up.duration);
});

test('multi-gear shifts scale within safe transient bounds',()=>{
 const single=sampleGearShiftAudioParameters({previousGear:3,gear:4,rpm:3600,throttle:.4});
 const multi=sampleGearShiftAudioParameters({previousGear:5,gear:2,rpm:6900,throttle:1});
 assert.ok(multi.gain>=single.gain);
 assert.ok(multi.gain<=.09);
 assert.ok(multi.duration<=.18);
 assert.ok(multi.frequency<=2100);
});

test('unchanged gear is silent and malformed shift telemetry remains bounded',()=>{
 const none=sampleGearShiftAudioParameters({previousGear:2,gear:2});
 const invalid=sampleGearShiftAudioParameters({previousGear:NaN,gear:Infinity,rpm:NaN,throttle:NaN});
 assert.equal(none.direction,'none');
 assert.equal(none.gain,0);
 for(const value of Object.values(invalid))if(typeof value==='number')assert.ok(Number.isFinite(value));
 assert.ok(invalid.gain<=.09);
});

test('rain progressively adds wet-road hiss and softens rolling texture',()=>{
 const dry=sampleV8AudioParameters({speed:32,surface:'asphalt',rainIntensity:0,active:true});
 const rain=sampleV8AudioParameters({speed:32,surface:'asphalt',rainIntensity:.8,active:true});
 const heavy=sampleV8AudioParameters({speed:32,surface:'asphalt',rainIntensity:1,active:true});
 assert.ok(rain.roadNoiseLevel>dry.roadNoiseLevel);
 assert.ok(heavy.roadNoiseLevel>rain.roadNoiseLevel);
 assert.ok(rain.roadNoiseCutoff<dry.roadNoiseCutoff);
 assert.equal(rain.rainIntensity,.8);
});

test('rain audio response is bounded and silent while paused or stationary',()=>{
 const wet=sampleV8AudioParameters({speed:55,surface:'gravel',rainIntensity:8,active:true});
 const stopped=sampleV8AudioParameters({speed:0,surface:'gravel',rainIntensity:1,active:true});
 const paused=sampleV8AudioParameters({speed:55,surface:'gravel',rainIntensity:1,active:false});
 assert.ok(wet.roadNoiseLevel<=.08);
 assert.ok(wet.roadNoiseCutoff>=280);
 assert.equal(wet.rainIntensity,1);
 assert.equal(stopped.roadNoiseLevel,0);
 assert.equal(paused.roadNoiseLevel,0);
});
