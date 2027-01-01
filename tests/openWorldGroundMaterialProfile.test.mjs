import test from 'node:test';
import assert from 'node:assert/strict';
import {getOpenWorldGroundMaterialProfile} from '../src/openWorldGroundMaterialProfile.js';
const ids=['desk','pencil','domino','watch','painter','vinyl','carpenter','scholar','mechanic','breakfast','attic'];
test('all destinations select authored natural ground materials',()=>{
 const profiles=ids.map(id=>getOpenWorldGroundMaterialProfile(id));
 assert.equal(new Set(profiles.map(p=>p.surface)).size,6);
 assert.ok(profiles.every(p=>p.roughness>=.8&&p.roughness<=1&&p.normalStrength>0&&p.normalStrength<=1&&p.macroVariation>=1));
 assert.ok(profiles.every(p=>Number.isFinite(p.erosionStrength)&&p.erosionStrength>=0&&p.erosionStrength<=.5));
 assert.ok(new Set(profiles.map(p=>p.erosionStrength)).size>8);
 assert.equal(new Set(profiles.map(p=>p.tint)).size,11);
 assert.ok(profiles.every(p=>Number.isInteger(p.tint)&&p.tint>=0&&p.tint<=0xffffff&&p.tintStrength>=.08&&p.tintStrength<=.14));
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

test('destination erosion profiles drive flow-aligned terrain shader breakup',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/uGroundMacroVariation=\{value:groundProfile\.macroVariation\}/);
 assert.match(source,/uniform float uGroundMacroVariation/);
 assert.match(source,/uGroundBiomeTint=\{value:new THREE\.Color\(groundProfile\.tint\)\}/);
 assert.match(source,/uniform vec3 uGroundBiomeTint/);
 assert.match(source,/mix\(vec3\(1\.0\),uGroundBiomeTint,uGroundBiomeTintStrength\)/);
 assert.match(source,/\* uGroundMacroVariation/);
 assert.match(source,/macro-drift-ground-detail-moisture-biome-tint-erosion-pbr-6/);
 assert.match(source,/uGroundErosionStrength=\{value:groundProfile\.erosionStrength\}/);
 assert.match(source,/groundFlowAngle/);
 assert.match(source,/vMacroGroundNormal/);
 assert.match(source,/beginnormal_vertex/);
 assert.match(source,/groundSlopeAlignment/);
 assert.match(source,/groundSlopeAxis/);
 assert.match(source,/groundErosionRill/);
});
