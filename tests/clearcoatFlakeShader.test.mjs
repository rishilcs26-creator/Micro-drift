import test from 'node:test';
import assert from 'node:assert/strict';
import {CLEARCOAT_FLAKE_PROFILE,createClearcoatFlakeFragmentPatch,getClearcoatFlakeShaderKey} from '../src/clearcoatFlakeShader.js';
import {readFile} from 'node:fs/promises';

test('metallic flake profile stays subtle and bounded for PC automotive paint',()=>{
 assert.ok(CLEARCOAT_FLAKE_PROFILE.worldCellScale>0);
 assert.ok(CLEARCOAT_FLAKE_PROFILE.intensity>0&&CLEARCOAT_FLAKE_PROFILE.intensity<=.3);
 assert.ok(CLEARCOAT_FLAKE_PROFILE.sparkleThreshold<CLEARCOAT_FLAKE_PROFILE.sparklePeak);
 assert.ok(CLEARCOAT_FLAKE_PROFILE.viewExponent>=1);
});
test('flake shader patch uses sparse view-dependent microflake highlights',()=>{
 const patch=createClearcoatFlakeFragmentPatch();
 assert.match(patch,/flakeFacing/);
 assert.match(patch,/smoothstep/);
 assert.match(patch,/gl_FragColor\.rgb/);
 assert.equal(getClearcoatFlakeShaderKey(),'macro-drift-clearcoat-metallic-flakes-1');
});
test('vehicle clearcoat paint compiles a world-space metallic flake response',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/paint\.onBeforeCompile=shader=>/);
 assert.match(source,/vMacroFlakeWorld = \(modelMatrix \* vec4\(transformed, 1\.0\)\)\.xyz/);
 assert.match(source,/macroFlakeHash/);
 assert.match(source,/macro-drift-clearcoat-metallic-flakes-1/);\n assert.match(source,/shader\\.vertexShader\\.replace\\('#include <begin_vertex>'/);\n assert.doesNotMatch(source,/shader\\.vertexShader\\.replace\\('#include <worldpos_vertex>'/);
});
