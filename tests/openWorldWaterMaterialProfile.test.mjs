import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getOpenWorldWaterMaterialProfile} from '../src/openWorldWaterMaterialProfile.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('all destinations have bounded natural water and waterfall material responses',()=>{
 const profiles=ids.map(id=>getOpenWorldWaterMaterialProfile(id));
 assert.ok(profiles.every(p=>p.roughness>=.1&&p.roughness<=.35));
 assert.ok(profiles.every(p=>p.opacity>=.8&&p.opacity<=.92));
 assert.ok(profiles.every(p=>p.rippleIntensity>=.06&&p.rippleIntensity<=.15));
 assert.ok(profiles.every(p=>p.rippleScale>=.24&&p.rippleScale<=.42));
 assert.ok(profiles.every(p=>p.waterfallOpacity>=.7&&p.waterfallOpacity<=.85));
 assert.ok(profiles.every(p=>p.fresnelStrength>=.15&&p.fresnelStrength<=.32));
 assert.ok(profiles.every(p=>Number.isInteger(p.edgeTint)&&p.edgeTint>=0&&p.edgeTint<=0xffffff));
 assert.ok(profiles.every(Object.isFrozen));
});
test('all eleven destinations use distinct water colours and surface responses',()=>{
 const signatures=ids.map(id=>{const p=getOpenWorldWaterMaterialProfile(id);return [p.color,p.roughness,p.rippleIntensity,p.rippleScale].join(':');});
 assert.equal(new Set(signatures).size,11);
});
test('unknown water profile falls back safely',()=>assert.deepEqual(getOpenWorldWaterMaterialProfile('unknown'),getOpenWorldWaterMaterialProfile('desk')));
test('main scene consumes destination water profile for streams, pools and cascades',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/getOpenWorldWaterMaterialProfile\(map\.id\)/);
 assert.match(source,/color:waterMaterialProfile\.color,roughness:waterMaterialProfile\.roughness/);
 assert.match(source,/intensity:waterMaterialProfile\.rippleIntensity,scale:waterMaterialProfile\.rippleScale/);
 assert.match(source,/color:waterMaterialProfile\.waterfallColor,roughness:waterMaterialProfile\.waterfallRoughness/);
 assert.match(source,/waterMaterialProfile\.foamColor/);
 assert.match(source,/uPoolFresnelStrength/);assert.match(source,/uPoolEdgeTint/);assert.match(source,/poolFresnel/);
 assert.match(source,/uWaterfallFresnelStrength/);assert.match(source,/uWaterfallEdgeTint/);assert.match(source,/waterfallFresnel/);
});
