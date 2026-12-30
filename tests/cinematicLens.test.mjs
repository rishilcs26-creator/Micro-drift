import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('cinematic lens pass is attached only to the PC composer lifecycle',async()=>{
 const source=await readFile(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(source,/pcCinematicLensState=attachCinematicLensPass\(pcComposerState\.composer,camera/);
 assert.match(source,/pcCinematicLensState\?\.updateSpeedFX/);
 assert.match(source,/pcComposerState\?\.dispose\(\);pcComposerState=null;pcCinematicLensState=null/);
 assert.match(source,/else\{if\(mobileGraphics&&mobileHeatHazeState\)/);
});
test('lens implementation clamps grain, vignette and speed-driven chromatic shift',async()=>{
 const source=await readFile(new URL('../src/cinematicLens.js',import.meta.url),'utf8');
 assert.match(source,/clamp\(Number\(opts\.grainOpacity/);
 assert.match(source,/clamp\(Number\(opts\.vignetteDarkness/);
 assert.match(source,/clamp\(Number\(speedNorm\)\s*\|\|\s*0,\s*0,\s*1\)/);
 assert.match(source,/pass\.dispose\?\.\(\)/);
});
