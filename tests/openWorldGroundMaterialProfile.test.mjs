import test from 'node:test';
import assert from 'node:assert/strict';
import {getOpenWorldGroundMaterialProfile} from '../src/openWorldGroundMaterialProfile.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('all destinations select authored natural ground materials',()=>{
 const profiles=ids.map(id=>getOpenWorldGroundMaterialProfile(id));
 assert.equal(new Set(profiles.map(p=>p.surface)).size,6);
 assert.ok(profiles.every(p=>p.roughness>=.8&&p.roughness<=1&&p.normalStrength>0&&p.normalStrength<=1&&p.macroVariation>=1));
 assert.ok(profiles.every(Object.isFrozen));
});
test('coastal, canyon, urban and alpine destinations use distinct grounded finishes',()=>{
 assert.equal(getOpenWorldGroundMaterialProfile('pencil').surface,'rock');
 assert.equal(getOpenWorldGroundMaterialProfile('vinyl').surface,'sand');
 assert.equal(getOpenWorldGroundMaterialProfile('domino').surface,'gravel');
 assert.equal(getOpenWorldGroundMaterialProfile('mechanic').surface,'concrete');
 assert.equal(getOpenWorldGroundMaterialProfile('attic').surface,'rock');
});
test('unknown destinations safely fall back to Alpine Valley',()=>{
 assert.deepEqual(getOpenWorldGroundMaterialProfile('unknown'),getOpenWorldGroundMaterialProfile('desk'));
});

test('destination macro-variation profile is consumed profile is consumed by the live terrain shader',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/uGroundMacroVariation=\{value:groundProfile\.macroVariation\}/);
 assert.match(source,/uniform float uGroundMacroVariation/);
 assert.match(source,/\* uGroundMacroVariation/);
 assert.match(source,/macro-drift-ground-detail-moisture-pbr-3/);
});
