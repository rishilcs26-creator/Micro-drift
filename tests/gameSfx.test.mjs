import test from 'node:test';
import assert from 'node:assert/strict';
import {readZipDirectory,createGameSfx} from '../src/gameSfx.js';

test('ZIP directory reader handles an empty archive safely',()=>{
 const bytes=new ArrayBuffer(22),view=new DataView(bytes);
 view.setUint32(0,0x06054b50,true);
 const entries=readZipDirectory(bytes);
 assert.equal(entries.size,0);
});

test('ZIP directory reader rejects malformed archives',()=>{
 assert.throws(()=>readZipDirectory(new ArrayBuffer(12)),/directory missing/);
});

test('game SFX safely degrades when Web Audio is unavailable',async()=>{
 const sfx=createGameSfx({AudioContextClass:null,fetchImpl:null});
 assert.equal(await sfx.unlock(),false);
 assert.equal(sfx.play('start'),false);
 sfx.setEnabled(false);
 assert.equal(sfx.enabled,false);
 assert.equal(sfx.setVolume(1.4),1);
 sfx.dispose();
});

test('wind loop controls safely no-op when Web Audio is unavailable',async()=>{
 const sfx=createGameSfx({AudioContextClass:null,fetchImpl:null});
 assert.equal(await sfx.unlock(),false);
 assert.doesNotThrow(()=>sfx.setWindLevel(1,true));
 assert.doesNotThrow(()=>sfx.setWindLevel(0,false));
 assert.doesNotThrow(()=>sfx.stopLoops());
 sfx.dispose();
});

function makeWindZip(){
 const name='macro_drift_game_sfx/environment/env_wind_open_road_loop.mp3',encoded=new TextEncoder().encode(name);
 const bytes=new Uint8Array(30+encoded.length+46+encoded.length+22),view=new DataView(bytes.buffer);
 let p=0;view.setUint32(p,0x04034b50,true);view.setUint16(p+4,20,true);view.setUint16(p+8,0,true);view.setUint32(p+18,0,true);view.setUint32(p+22,0,true);view.setUint16(p+26,encoded.length,true);bytes.set(encoded,p+30);
 p=30+encoded.length;const central=p;view.setUint32(p,0x02014b50,true);view.setUint16(p+4,20,true);view.setUint16(p+6,20,true);view.setUint16(p+10,0,true);view.setUint32(p+20,0,true);view.setUint32(p+24,0,true);view.setUint16(p+28,encoded.length,true);view.setUint32(p+42,0,true);bytes.set(encoded,p+46);
 p+=46+encoded.length;view.setUint32(p,0x06054b50,true);view.setUint16(p+8,1,true);view.setUint16(p+10,1,true);view.setUint32(p+12,46+encoded.length,true);view.setUint32(p+16,central,true);
 return bytes.buffer;
}
function makeAudioHarness(){
 const sources=[];
 class FakeAudioContext{
  constructor(){this.currentTime=4;this.state='running';this.destination={};}
  createGain(){return {gain:{value:0,setTargetAtTime(value){this.value=value;},cancelScheduledValues(){}},connect(){},disconnect(){}};}
  createBufferSource(){const source={loop:false,connect(){},disconnect(){},start(){this.started=true;},stop(when){this.stoppedAt=when;}};sources.push(source);return source;}
  decodeAudioData(){return Promise.resolve({duration:8});}
  close(){return Promise.resolve();}
 }
 return {sources,FakeAudioContext};
}
test('wind loop fades and schedules source stop when driving becomes inactive',async()=>{
 const harness=makeAudioHarness(),sfx=createGameSfx({AudioContextClass:harness.FakeAudioContext,fetchImpl:async()=>({ok:true,arrayBuffer:async()=>makeWindZip()})});
 assert.equal(await sfx.unlock(),true);
 sfx.setWindLevel(1,true);assert.equal(harness.sources.length,1);assert.equal(harness.sources[0].started,true);
 sfx.setWindLevel(0,false);assert.equal(harness.sources[0].stoppedAt,4.48);
 sfx.setWindLevel(0,false);assert.equal(harness.sources[0].stoppedAt,4.48);
 sfx.dispose();
});
test('rapid wind reactivation cannot let an old source clear the new loop',async()=>{
 const harness=makeAudioHarness(),sfx=createGameSfx({AudioContextClass:harness.FakeAudioContext,fetchImpl:async()=>({ok:true,arrayBuffer:async()=>makeWindZip()})});
 await sfx.unlock();sfx.setWindLevel(.8,true);const old=harness.sources[0];
 sfx.setWindLevel(0,false);sfx.setWindLevel(.9,true);assert.equal(harness.sources.length,2);
 old.onended?.();sfx.setWindLevel(0,false);assert.equal(harness.sources[1].stoppedAt,4.48);
 sfx.dispose();
});
test('disabling audio also schedules wind loop shutdown',async()=>{
 const harness=makeAudioHarness(),sfx=createGameSfx({AudioContextClass:harness.FakeAudioContext,fetchImpl:async()=>({ok:true,arrayBuffer:async()=>makeWindZip()})});
 await sfx.unlock();sfx.setWindLevel(1,true);sfx.setEnabled(false);
 assert.equal(harness.sources[0].stoppedAt,4.48);sfx.dispose();
});
