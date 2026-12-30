import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('open-world ground detail fades with camera distance',()=>{
 assert.match(source,/groundDetailFade\s*=\s*1\.0\s*-\s*smoothstep\(420\.0,\s*1650\.0,\s*distance\(vMacroGroundWorld,\s*cameraPosition\)\)/);
 assert.match(source,/macro-drift-ground-detail-distance-lod-pbr-3/);
});
test('expensive high-frequency ground noise is gated to nearby fragments',()=>{
 const start=source.indexOf('float groundMicro = 0.5;');
 const end=source.indexOf('float puddleNoise',start);
 assert.ok(start>=0&&end>start);
 const block=source.slice(start,end);
 assert.match(block,/if\s*\(groundDetailFade\s*>\s*0\.001\)/);
 assert.match(block,/groundMicro\s*=\s*macroGroundNoise\(vMacroGroundWorld \* uGroundMicroScale\)/);
 assert.match(block,/groundGrain\s*=\s*macroGroundNoise\(vMacroGroundWorld \* 3\.7\)/);
});
test('near-ground detail response fades without changing puddle and moisture controls',()=>{
 assert.match(source,/groundMicro - 0\.5\) \* 0\.045 \* groundDetailFade/);
 assert.match(source,/groundGrain - 0\.5\) \* 0\.018 \* groundDetailFade/);
 assert.match(source,/uGroundPuddleIntensity/);
 assert.match(source,/uGroundWetness/);
});
