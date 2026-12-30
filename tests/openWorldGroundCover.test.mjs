import test from 'node:test';
import assert from 'node:assert/strict';
import {getOpenWorldGroundCoverProfile} from '../src/openWorldGroundCover.js';

const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('every destination has a bounded biome-aware PC ground-cover profile',()=>{
 for(const id of ids){const p=getOpenWorldGroundCoverProfile(id,{pc:true});assert.ok(p.bladesPerTuft>=3&&p.bladesPerTuft<=6);assert.ok(p.radius>=.16&&p.radius<=.22);assert.ok(p.height>=.84&&p.height<=1.12);assert.equal(p.pc,true);}
});
test('PC ground cover has more blade instances than the mobile compatibility profile',()=>{
 for(const id of ids){const pc=getOpenWorldGroundCoverProfile(id,{pc:true}),mobile=getOpenWorldGroundCoverProfile(id,{pc:false});assert.ok(pc.bladesPerTuft>mobile.bladesPerTuft);assert.equal(mobile.bladesPerTuft,3);}
});
test('unknown destinations use a stable fallback profile',()=>assert.deepEqual(getOpenWorldGroundCoverProfile('unknown'),getOpenWorldGroundCoverProfile('desk')));
