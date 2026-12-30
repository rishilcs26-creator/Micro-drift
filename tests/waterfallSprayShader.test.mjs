import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
test('waterfall mist shader uses real line breaks and soft circular particle alpha',()=>{
 const start=main.indexOf("sprayMaterial.onBeforeCompile=shader=>{");
 const end=main.indexOf("sprayMaterial.customProgramCacheKey",start);
 const block=main.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.ok(block.includes("'#include <common>\\nvarying float vSprayFade;'"));
 assert.ok(block.includes('gl_PointCoord-vec2(0.5)'));
 assert.ok(block.includes('smoothstep(0.72,1.0,sprayRadius)'));
 assert.ok(block.includes('diffuseColor.a*=vSprayFade*sprayDisc'));
 assert.ok(!block.includes('\\\\nattribute'),'shader injections must not contain literal escaped backslash-n sequences');
});
test('waterfall particle shader cache key changes with the soft-disc shader revision',()=>{
 assert.ok(main.includes("animated-waterfall-mist-v2"));
});
