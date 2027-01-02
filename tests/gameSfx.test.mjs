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
