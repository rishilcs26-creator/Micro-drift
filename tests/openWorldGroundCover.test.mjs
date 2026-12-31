import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getOpenWorldGroundCoverProfile} from '../src/openWorldGroundCover.js';

const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('every destination has a bounded biome-aware PC ground-cover profile',()=>{
 for(const id of ids){const p=getOpenWorldGroundCoverProfile(id,{pc:true});assert.ok(p.bladesPerTuft>=3&&p.bladesPerTuft<=6);assert.ok(p.radius>=.16&&p.radius<=.22);assert.ok(p.height>=.84&&p.height<=1.12);assert.equal(p.pc,true);assert.ok(p.bladeSegments>=3&&p.bladeSegments<=5);assert.ok(p.bladeWidthScale>=.8&&p.bladeWidthScale<=1.15);assert.equal(p.palette.length,3);}
});
test('PC ground cover has more blade instances than the mobile compatibility profile',()=>{
 for(const id of ids){const pc=getOpenWorldGroundCoverProfile(id,{pc:true}),mobile=getOpenWorldGroundCoverProfile(id,{pc:false});assert.ok(pc.bladesPerTuft>mobile.bladesPerTuft);assert.equal(mobile.bladesPerTuft,3);}
});
test('unknown destinations use a stable fallback profile',()=>assert.deepEqual(getOpenWorldGroundCoverProfile('unknown'),getOpenWorldGroundCoverProfile('desk')));

test('all destinations use unique natural ground-cover palettes and blade silhouettes',()=>{
 const profiles=ids.map(id=>getOpenWorldGroundCoverProfile(id,{pc:true}));
 assert.equal(new Set(profiles.map(p=>p.palette.join(','))).size,11);
 assert.equal(new Set(profiles.map(p=>p.bladeSegments+':'+p.bladeWidthScale)).size,11);
 assert.ok(profiles.every(p=>Object.isFrozen(p.palette)&&p.palette.every(color=>Number.isInteger(color)&&color>=0&&color<=0xffffff)));
});
test('main scene consumes biome-authored grass palette and blade geometry',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/new THREE\.ConeGeometry\(groundCoverProfile\.radius\*groundCoverProfile\.bladeWidthScale/);
 assert.match(source,/groundCoverProfile\.bladeSegments/);
 assert.match(source,/grassColor\.setHex\(groundCoverProfile\.palette\[tuft\.variant\]\)/);
});
